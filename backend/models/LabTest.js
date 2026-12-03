import mongoose from 'mongoose';

const labTestSchema = new mongoose.Schema(
  {
    patientId: { type: String, required: true },
    patientName: { type: String, required: true },
    orderedByDoctor: { type: String, default: 'Self-Booked / OPD' },
    testCategory: {
      type: String,
      enum: ['Blood Test', 'Urine Test', 'ECG', 'X-Ray', 'CT Scan', 'MRI', 'Ultrasound'],
      required: true,
    },
    testName: { type: String, required: true },
    bookingDate: { type: String, required: true },
    sampleStatus: {
      type: String,
      enum: ['Pending Collection', 'Sample Collected', 'Processing', 'Completed'],
      default: 'Pending Collection',
    },
    doctorReviewStatus: { type: String, enum: ['Pending Review', 'Reviewed'], default: 'Pending Review' },
    results: [
      {
        parameter: String,
        value: String,
        unit: String,
        referenceRange: String,
        status: { type: String, enum: ['Normal', 'Low', 'High', 'Borderline', 'Pending'] },
      },
    ],
    technicianNotes: { type: String, default: '' },
    isSyntheticDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('LabTest', labTestSchema);
