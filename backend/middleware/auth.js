import jwt from 'jsonwebtoken';
import { demoStore } from '../utils/demoStore.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'medora_ai_dev_fallback_secret_2026';

export const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id || user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      uniquePatientId: user.uniquePatientId || null,
      isDemo: Boolean(user.isDemo),
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized: Missing authentication token' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized: Invalid or expired token' });
  }
};

export const optionalAuth = (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      req.user = jwt.verify(token, getJwtSecret());
    }
  } catch {
    // proceed unauthenticated
  }
  next();
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      demoStore.addAuditLog({
        actorId: req.user.id,
        actorRole: req.user.role,
        actorName: req.user.name,
        action: 'ACCESS_DENIED',
        resource: req.originalUrl,
        ipAddress: req.ip,
      });
      return res.status(403).json({
        message: `Access denied. Role '${req.user.role}' is not authorized for this module.`,
      });
    }
    next();
  };
};

export const logAccess = (action, resource) => (req, _res, next) => {
  if (req.user) {
    demoStore.addAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      actorName: req.user.name,
      action,
      targetPatientId: req.params?.patientId || req.body?.patientId || null,
      resource: resource || req.originalUrl,
      ipAddress: req.ip,
    });
  }
  next();
};
