import mongoose from 'mongoose';

const bedSchema = new mongoose.Schema({
  bedNumber: { type: String, required: true },
  wardType: { type: String, enum: ['General Ward', 'Private Room', 'ICU', 'Emergency'], required: true },
  wardName: { type: String, required: true },
  status: { type: String, enum: ['Available', 'Occupied', 'Cleaning', 'Maintenance'], default: 'Available' },
  patientId: { type: String, default: '' },
  patientName: { type: String, default: '' },
  admissionDate: { type: String, default: '' },
  isDemo: { type: Boolean, default: true },
});

const surgerySchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  patientName: { type: String, required: true },
  procedureName: { type: String, required: true },
  department: { type: String, required: true },
  surgeonName: { type: String, required: true },
  scheduledDate: { type: String, required: true },
  operatingRoom: { type: String, required: true },
  status: { type: String, enum: ['Scheduled', 'Pre-Op Ready', 'In-Progress', 'Post-Op Monitoring', 'Completed'], default: 'Scheduled' },
  preOpChecklist: [{ item: String, completed: Boolean }],
  postOpNotes: { type: String, default: '' },
  isDemo: { type: Boolean, default: true },
});

const billingSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true },
  patientId: { type: String, required: true },
  patientName: { type: String, required: true },
  breakdown: {
    consultation: { type: Number, default: 0 },
    laboratory: { type: Number, default: 0 },
    pharmacy: { type: Number, default: 0 },
    roomCharges: { type: Number, default: 0 },
    surgery: { type: Number, default: 0 },
  },
  totalAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['Pending', 'Paid (Simulated)', 'Paid', 'Claimed'], default: 'Pending' },
  insuranceProvider: { type: String, default: '' },
  policyNumber: { type: String, default: '' },
  claimStatus: { type: String, enum: ['None', 'Submitted', 'Under Review', 'Approved (Demo)', 'Rejected'], default: 'None' },
  isSimulated: { type: Boolean, default: true },
  date: { type: String, required: true },
});

const bloodBankSchema = new mongoose.Schema({
  bankName: { type: String, required: true },
  city: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, required: true },
  gps: { lat: Number, lng: Number },
  authorizedIntegration: { type: Boolean, default: false },
  stock: {
    'A+': String,
    'A-': String,
    'B+': String,
    'B-': String,
    'AB+': String,
    'AB-': String,
    'O+': String,
    'O-': String,
  },
  isDemo: { type: Boolean, default: true },
});

export const Bed = mongoose.model('Bed', bedSchema);
export const Surgery = mongoose.model('Surgery', surgerySchema);
export const Billing = mongoose.model('Billing', billingSchema);
export const BloodBank = mongoose.model('BloodBank', bloodBankSchema);
