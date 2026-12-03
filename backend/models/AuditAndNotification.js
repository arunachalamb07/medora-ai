import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  medicineName: { type: String, required: true },
  dosage: { type: String, required: true },
  prescribedBy: { type: String, required: true },
  schedule: {
    morning: { type: Boolean, default: false },
    afternoon: { type: Boolean, default: false },
    night: { type: Boolean, default: false },
  },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  takenCount: { type: Number, default: 0 },
  missedCount: { type: Number, default: 0 },
  isDemo: { type: Boolean, default: true },
});

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: String, required: true },
    actorRole: { type: String, required: true },
    actorName: { type: String },
    action: { type: String, required: true },
    targetPatientId: { type: String },
    resource: { type: String, required: true },
    ipAddress: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: String, default: 'all' },
    roleTarget: { type: String, default: 'all' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'alert', 'emergency', 'appointment', 'lab', 'pharmacy'], default: 'info' },
    read: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Reminder = mongoose.model('Reminder', reminderSchema);
export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export const Notification = mongoose.model('Notification', notificationSchema);
