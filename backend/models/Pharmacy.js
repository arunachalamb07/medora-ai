import mongoose from 'mongoose';

const pharmacyItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    genericName: { type: String, required: true },
    category: { type: String, default: 'General' },
    batchNumber: { type: String, required: true },
    expiryDate: { type: String, required: true },
    stock: { type: Number, required: true, min: 0 },
    lowStockThreshold: { type: Number, default: 25 },
    price: { type: Number, required: true },
    requiresPrescription: { type: Boolean, default: true },
    manufacturer: { type: String, default: 'Demo Pharma Labs' },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const pharmacyOrderSchema = new mongoose.Schema(
  {
    patientId: { type: String, required: true },
    patientName: { type: String, required: true },
    items: [{ medicineId: String, name: String, quantity: Number, price: Number }],
    prescriptionId: { type: String, default: '' },
    prescriptionVerified: { type: Boolean, default: false },
    verifiedBy: { type: String, default: '' },
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['Pending Verification', 'Verified', 'Dispensed', 'Cancelled'], default: 'Pending Verification' },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const PharmacyItem = mongoose.model('PharmacyItem', pharmacyItemSchema);
export const PharmacyOrder = mongoose.model('PharmacyOrder', pharmacyOrderSchema);
