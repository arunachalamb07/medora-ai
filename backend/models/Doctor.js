import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    photo: { type: String, default: '' },
    specialization: { type: String, required: true },
    subSpecialization: { type: String, default: '' },
    qualifications: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    experienceYears: { type: Number, required: true, min: 0 },
    hospitalAffiliation: { type: String, required: true },
    hospitalAddress: { type: String, required: true },
    languages: [{ type: String }],
    consultationFee: { type: Number, required: true },
    consultationType: [{ type: String, enum: ['Hospital', 'Online', 'Both'] }],
    availableTimings: { type: String, default: '09:00 AM - 05:00 PM' },
    appointmentSlots: [{ time: String, available: Boolean }],
    verifiedCredentials: { type: Boolean, default: false },
    verificationNote: { type: String, default: 'Fictional Demo Profile for Prototype' },
    isDemoProfile: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    reviews: [
      {
        patientName: String,
        rating: Number,
        comment: String,
        date: String,
        isDemo: { type: Boolean, default: true },
      },
    ],
    availableToday: { type: Boolean, default: true },
    onlineConsultation: { type: Boolean, default: true },
    gps: {
      lat: { type: Number },
      lng: { type: Number },
    },
    treatedConditions: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('Doctor', doctorSchema);
