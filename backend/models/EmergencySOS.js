import mongoose from 'mongoose';

const emergencySOSSchema = new mongoose.Schema(
  {
    patientId: { type: String },
    patientName: { type: String, required: true },
    phone: { type: String, required: true },
    emergencyContact: { name: String, phone: String },
    gps: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      accuracy: { type: Number },
    },
    addressNote: { type: String, default: '' },
    severity: { type: String, enum: ['Critical', 'High', 'Moderate'], default: 'Critical' },
    status: {
      type: String,
      enum: ['Request Created', 'Request Accepted', 'Ambulance Assigned', 'Ambulance En Route', 'Patient Picked Up', 'Hospital Reached'],
      default: 'Request Created',
    },
    ambulanceUnit: { type: String, default: 'Pending Dispatch' },
    ambulanceDriver: { type: String, default: '' },
    ambulanceLocation: { lat: Number, lng: Number },
    targetHospital: { type: String, default: '' },
    trackingMode: { type: String, enum: ['simulated', 'real'], default: 'simulated' },
    emergencyAlertSentToContact: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('EmergencySOS', emergencySOSSchema);
