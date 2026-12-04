import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { protect, optionalAuth, authorizeRoles, logAccess } from '../middleware/auth.js';
import {
  getAppointments, createAppointment, updateAppointment,
  getMedicalRecords, createMedicalRecord, uploadMedicalDocument,
  getEmergencies, triggerSOS, updateEmergencyStatus,
  getLabTests, bookLabTest, updateLabTest,
  getPharmacyInventory, updatePharmacyStock, createPharmacyOrder, verifyPharmacyOrder,
  getBeds, updateBed,
  getSurgeries, createOrUpdateSurgery,
  getBloodBanks, createBloodRequest,
  getBills, updateBill,
  getVitals, addVitalReading,
  getRemindersAndVaccinations, logReminderDose,
  getFeedbackAndNotifications, createFeedback,
  getAdminAnalytics,
} from '../controllers/clinicalController.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({
  dest: path.join(__dirname, '../uploads'),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const router = Router();

// Appointments & Queue
router.get('/appointments', protect, getAppointments);
router.post('/appointments', protect, createAppointment);
router.patch('/appointments/:id', protect, authorizeRoles('patient', 'doctor', 'nurse', 'admin'), updateAppointment);

// Medical Records (OPD / IPD / Upload)
router.get('/records', protect, logAccess('ACCESS_MEDICAL_RECORDS'), getMedicalRecords);
router.post('/records', protect, authorizeRoles('doctor', 'nurse', 'admin', 'patient'), createMedicalRecord);
router.post('/records/upload', protect, upload.single('document'), uploadMedicalDocument);

// Emergency SOS & Ambulance
router.get('/emergencies', protect, authorizeRoles('admin', 'ambulance_operator', 'doctor', 'nurse', 'patient'), getEmergencies);
router.post('/emergencies/sos', optionalAuth, triggerSOS);
router.patch('/emergencies/:id', protect, authorizeRoles('admin', 'ambulance_operator', 'doctor'), updateEmergencyStatus);

// Laboratory
router.get('/labs', protect, getLabTests);
router.post('/labs', protect, bookLabTest);
router.patch('/labs/:id', protect, authorizeRoles('lab_staff', 'doctor', 'admin'), updateLabTest);

// Pharmacy
router.get('/pharmacy', optionalAuth, getPharmacyInventory);
router.patch('/pharmacy/items/:id', protect, authorizeRoles('pharmacist', 'admin'), updatePharmacyStock);
router.post('/pharmacy/orders', protect, createPharmacyOrder);
router.patch('/pharmacy/orders/:id', protect, authorizeRoles('pharmacist', 'admin'), verifyPharmacyOrder);

// Beds & ICU
router.get('/beds', protect, authorizeRoles('admin', 'nurse', 'doctor'), getBeds);
router.patch('/beds/:id', protect, authorizeRoles('admin', 'nurse', 'doctor'), updateBed);

// Surgeries
router.get('/surgeries', protect, authorizeRoles('admin', 'doctor', 'nurse'), getSurgeries);
router.post('/surgeries', protect, authorizeRoles('admin', 'doctor'), createOrUpdateSurgery);
router.patch('/surgeries/:id', protect, authorizeRoles('admin', 'doctor', 'nurse'), createOrUpdateSurgery);

// Blood Bank
router.get('/blood-bank', optionalAuth, getBloodBanks);
router.post('/blood-bank/request', optionalAuth, createBloodRequest);

// Billing & Insurance
router.get('/bills', protect, getBills);
router.patch('/bills/:id', protect, authorizeRoles('patient', 'admin'), updateBill);

// Patient Health Monitoring (Vitals)
router.get('/vitals', protect, getVitals);
router.post('/vitals', protect, addVitalReading);

// Medicine Reminders & Vaccinations
router.get('/reminders', protect, getRemindersAndVaccinations);
router.post('/reminders/:id/log', protect, logReminderDose);

// Feedback & Notifications
router.get('/community', optionalAuth, getFeedbackAndNotifications);
router.post('/feedback', protect, createFeedback);

// Admin Analytics
router.get('/admin/analytics', protect, authorizeRoles('admin'), getAdminAnalytics);

export default router;
