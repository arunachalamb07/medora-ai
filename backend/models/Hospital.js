import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['Multi-Specialty', 'Government', 'Private', 'Emergency', 'Clinic', 'Pharmacy', 'Laboratory', 'Blood Bank', 'Diagnostic Center'],
      default: 'Multi-Specialty',
    },
    address: { type: String, required: true },
    city: { type: String, default: 'Chennai' },
    phone: { type: String, required: true },
    departments: [{ type: String }],
    facilities: [{ type: String }],
    operatingHours: { type: String, default: 'Verify directly with facility' },
    emergencyAvailable: { type: Boolean, default: false },
    icuAvailable: { type: Boolean, default: false },
    bedAvailabilityIntegrated: { type: Boolean, default: false },
    bedSummary: {
      generalAvailable: { type: Number, default: null },
      icuAvailable: { type: Number, default: null },
      emergencyAvailable: { type: Number, default: null },
      note: { type: String, default: 'Real-time bed count available only when integrated with hospital HIS' },
    },
    rating: { type: Number, default: null },
    ratingSource: { type: String, default: 'Demo Directory' },
    gps: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Hospital', hospitalSchema);
