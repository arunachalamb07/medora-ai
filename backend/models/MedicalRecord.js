import mongoose from 'mongoose';

const medicalRecordSchema = new mongoose.Schema(
  {
    patientId: { type: String, required: true },
    patientName: { type: String },
    visitType: { type: String, enum: ['OPD', 'IPD', 'Emergency', 'Telemedicine', 'UploadedDocument'], default: 'OPD' },
    doctorId: { type: String },
    doctorName: { type: String },
    department: { type: String },
    hospitalName: { type: String },
    chiefComplaint: { type: String },
    diagnosis: { type: String },
    treatmentPlan: { type: String },
    approvedByDoctor: { type: Boolean, default: false },
    prescriptions: [
      {
        medicineName: String,
        dosage: String,
        schedule: { morning: Boolean, afternoon: Boolean, night: Boolean },
        durationDays: Number,
        instructions: String,
        prescribedBy: String,
      },
    ],
    labOrders: [{ testName: String, urgency: String, status: String }],
    vitals: {
      heartRate: Number,
      bloodPressure: String,
      spo2: Number,
      temperature: Number,
      bloodGlucose: Number,
      weight: Number,
      recordedAt: String,
      isSimulated: { type: Boolean, default: true },
    },
    ipdDetails: {
      ward: String,
      bedNumber: String,
      admissionDate: String,
      dischargeDate: String,
      nurseObservations: [{ time: String, note: String, nurseName: String }],
      medicationAdmin: [{ medicine: String, time: String, administeredBy: String }],
      dischargeSummary: String,
    },
    documents: [
      {
        title: String,
        fileName: String,
        fileUrl: String,
        fileType: String,
        uploadedAt: String,
      },
    ],
    consentSharedWith: [{ doctorId: String, doctorName: String, grantedAt: String }],
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('MedicalRecord', medicalRecordSchema);
