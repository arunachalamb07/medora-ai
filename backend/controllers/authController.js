import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import { getDbStatus } from '../config/db.js';
import { demoStore } from '../utils/demoStore.js';
import { generateToken } from '../middleware/auth.js';

const sanitizeUser = (u) => {
  const obj = u.toObject ? u.toObject() : { ...u };
  delete obj.password;
  delete obj.resetToken;
  delete obj.resetTokenExpiry;
  return obj;
};

export const register = async (req, res) => {
  try {
    const { name, email, password, role = 'patient', phone, age, gender, bloodGroup, address, staffMeta } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const uniquePatientId = role === 'patient' ? `MED-PAT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}` : undefined;

    if (getDbStatus().connected) {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) return res.status(409).json({ message: 'Email is already registered.' });

      const user = await User.create({
        name,
        email: normalizedEmail,
        password,
        role,
        phone,
        uniquePatientId,
        age,
        gender,
        bloodGroup,
        address,
        staffMeta,
        isDemo: false,
      });
      const token = generateToken(user);
      demoStore.addAuditLog({ actorId: user._id.toString(), actorRole: user.role, actorName: user.name, action: 'USER_REGISTERED', resource: '/api/auth/register' });
      return res.status(201).json({ user: sanitizeUser(user), token });
    }

    // In-memory store (Real user isolation: isDemo = false)
    const exists = demoStore.users.find((u) => u.email === normalizedEmail);
    if (exists) return res.status(409).json({ message: 'Email is already registered.' });

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = {
      _id: `usr-${Date.now()}`,
      name,
      email: normalizedEmail,
      password: passwordHash,
      role,
      phone: phone || '',
      uniquePatientId,
      age: age || null,
      gender: gender || 'Prefer not to say',
      bloodGroup: bloodGroup || 'Unknown',
      address: address || '',
      emergencyContacts: [],
      allergies: [],
      existingConditions: [],
      previousSurgeries: [],
      familyHistory: [],
      currentMedications: [],
      consentSettings: {
        shareWithDoctors: true,
        shareWithLabs: true,
        shareWithPharmacy: false,
        emergencyAccessOverride: true,
        grantedDoctors: [],
      },
      staffMeta: staffMeta || {},
      isDemo: false,
      createdAt: new Date().toISOString(),
    };
    demoStore.users.push(newUser);
    demoStore.addAuditLog({ actorId: newUser._id, actorRole: newUser.role, actorName: newUser.name, action: 'USER_REGISTERED', resource: '/api/auth/register' });
    const token = generateToken(newUser);
    return res.status(201).json({ user: sanitizeUser(newUser), token });
  } catch (err) {
    return res.status(500).json({ message: 'Registration error', error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const normalizedEmail = email.toLowerCase().trim();

    if (getDbStatus().connected) {
      const user = await User.findOne({ email: normalizedEmail });
      if (user && (await user.comparePassword(password))) {
        const token = generateToken(user);
        demoStore.addAuditLog({ actorId: user._id.toString(), actorRole: user.role, actorName: user.name, action: 'LOGIN_SUCCESS', resource: '/api/auth/login' });
        return res.json({ user: sanitizeUser(user), token });
      }
    }

    const demoUser = demoStore.users.find((u) => u.email === normalizedEmail);
    if (!demoUser) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, demoUser.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(demoUser);
    demoStore.addAuditLog({ actorId: demoUser._id, actorRole: demoUser.role, actorName: demoUser.name, action: 'LOGIN_SUCCESS', resource: '/api/auth/login' });
    return res.json({ user: sanitizeUser(demoUser), token });
  } catch (err) {
    return res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email is required.' });
  const resetToken = crypto.randomBytes(16).toString('hex');
  return res.json({
    message: 'If an account matches this email, a password reset link/token has been generated (Demo simulation).',
    demoResetToken: resetToken,
  });
};

export const getProfile = async (req, res) => {
  try {
    if (getDbStatus().connected && !req.user.isDemo) {
      const user = await User.findById(req.user.id);
      if (user) return res.json({ user: sanitizeUser(user) });
    }
    const user = demoStore.users.find((u) => u._id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User profile not found.' });
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'name', 'phone', 'age', 'gender', 'bloodGroup', 'address',
      'emergencyContacts', 'allergies', 'existingConditions',
      'previousSurgeries', 'familyHistory', 'currentMedications', 'consentSettings',
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (getDbStatus().connected && !req.user.isDemo) {
      const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true });
      if (user) return res.json({ user: sanitizeUser(user) });
    }

    const idx = demoStore.users.findIndex((u) => u._id === req.user.id);
    if (idx === -1) return res.status(404).json({ message: 'User not found.' });

    demoStore.users[idx] = { ...demoStore.users[idx], ...updates };
    demoStore.addAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      actorName: req.user.name,
      action: 'PROFILE_OR_CONSENT_UPDATED',
      targetPatientId: demoStore.users[idx].uniquePatientId || req.user.id,
      resource: '/api/auth/profile',
    });
    return res.json({ user: sanitizeUser(demoStore.users[idx]) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getAuditLogs = async (req, res) => {
  return res.json({ logs: demoStore.auditLogs.slice(0, 100) });
};
