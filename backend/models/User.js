import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ['patient', 'doctor', 'nurse', 'admin', 'pharmacist', 'lab_staff', 'ambulance_operator'],
      default: 'patient',
    },
    phone: { type: String, default: '' },
    uniquePatientId: { type: String, unique: true, sparse: true },
    age: { type: Number },
    gender: { type: String, enum: ['Male', 'Female', 'Other', 'Prefer not to say'], default: 'Prefer not to say' },
    bloodGroup: { type: String, default: 'Unknown' },
    address: { type: String, default: '' },
    emergencyContacts: [
      {
        name: String,
        relation: String,
        phone: String,
      },
    ],
    allergies: [{ type: String }],
    existingConditions: [{ type: String }],
    previousSurgeries: [{ procedure: String, year: String, hospital: String }],
    familyHistory: [{ relation: String, condition: String }],
    currentMedications: [{ name: String, dosage: String, frequency: String }],
    consentSettings: {
      shareWithDoctors: { type: Boolean, default: true },
      shareWithLabs: { type: Boolean, default: true },
      shareWithPharmacy: { type: Boolean, default: false },
      emergencyAccessOverride: { type: Boolean, default: true },
      grantedDoctors: [{ type: String }],
    },
    staffMeta: {
      department: String,
      licenseNumber: String,
      hospitalAffiliation: String,
      shift: String,
    },
    resetToken: String,
    resetTokenExpiry: Date,
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
