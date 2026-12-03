import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: String, required: true },
    patientName: { type: String, required: true },
    doctorId: { type: String, required: true },
    doctorName: { type: String, required: true },
    department: { type: String, required: true },
    hospitalName: { type: String, required: true },
    date: { type: String, required: true },
    slot: { type: String, required: true },
    consultationType: { type: String, enum: ['Hospital', 'Online'], default: 'Hospital' },
    tokenNumber: { type: String, required: true },
    queueNumber: { type: Number, required: true },
    estimatedWaitMinutes: { type: Number, default: 15 },
    status: {
      type: String,
      enum: ['Booked', 'Checked-In', 'In-Consultation', 'Completed', 'Cancelled', 'Rescheduled'],
      default: 'Booked',
    },
    symptoms: { type: String, default: '' },
    diagnosis: { type: String, default: '' },
    doctorNotes: { type: String, default: '' },
    followUpDate: { type: String, default: '' },
    meetingLink: { type: String, default: '' },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Appointment', appointmentSchema);
