import { demoStore } from '../utils/demoStore.js';
import { calculateDistanceKm } from '../utils/geo.js';

const getModeFlag = (req) => (req.query.mode || req.body.mode || (req.user?.isDemo ? 'demo' : 'demo')) === 'demo';

// ================= APPOINTMENTS & QUEUE =================
export const getAppointments = (req, res) => {
  const isDemo = getModeFlag(req);
  let list = demoStore.filterByMode(demoStore.appointments, isDemo);

  if (req.user.role === 'patient') {
    const pid = req.user.uniquePatientId || req.user.id;
    list = list.filter((a) => a.patientId === pid || a.patientName.includes(req.user.name));
  }
  return res.json({ appointments: list });
};

export const createAppointment = (req, res) => {
  const { doctorId, date, slot, consultationType = 'Hospital', symptoms = '' } = req.body;
  const doc = demoStore.doctors.find((d) => d._id === doctorId);
  if (!doc) return res.status(404).json({ message: 'Selected doctor not found.' });

  const isDemo = Boolean(req.user.isDemo);
  const existingToday = demoStore.appointments.filter((a) => a.doctorId === doctorId && a.date === date && a.status !== 'Cancelled');
  const queueNumber = existingToday.length + 1;
  const deptPrefix = doc.specialization.slice(0, 4).toUpperCase();
  const tokenNumber = `${deptPrefix}-${String(queueNumber).padStart(2, '0')}`;

  const apt = {
    _id: `apt-${Date.now()}`,
    patientId: req.user.uniquePatientId || req.user.id,
    patientName: req.user.name,
    doctorId: doc._id,
    doctorName: doc.name,
    department: doc.specialization,
    hospitalName: doc.hospitalAffiliation,
    date: date || new Date().toISOString().slice(0, 10),
    slot: slot || '10:00 AM',
    consultationType,
    tokenNumber,
    queueNumber,
    estimatedWaitMinutes: (queueNumber - 1) * 15,
    status: 'Booked',
    symptoms,
    diagnosis: '',
    doctorNotes: '',
    followUpDate: '',
    meetingLink: consultationType === 'Online' ? `MEDORA-TELE-${Math.floor(1000 + Math.random() * 9000)}` : '',
    isDemo,
    createdAt: new Date().toISOString(),
  };

  demoStore.appointments.unshift(apt);
  const notif = demoStore.addNotification({
    roleTarget: 'all',
    title: 'Appointment Confirmed',
    message: `Token ${tokenNumber} booked with ${doc.name} on ${apt.date} at ${apt.slot}.`,
    type: 'appointment',
    isDemo,
  });
  req.app.get('io')?.emit('notification', notif);
  req.app.get('io')?.emit('queue_update', apt);

  return res.status(201).json({ appointment: apt });
};

export const updateAppointment = (req, res) => {
  const idx = demoStore.appointments.findIndex((a) => a._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Appointment not found.' });

  const allowed = ['status', 'date', 'slot', 'diagnosis', 'doctorNotes', 'followUpDate', 'estimatedWaitMinutes'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) demoStore.appointments[idx][key] = req.body[key];
  }
  req.app.get('io')?.emit('queue_update', demoStore.appointments[idx]);
  return res.json({ appointment: demoStore.appointments[idx] });
};

// ================= MEDICAL RECORDS (OPD / IPD / UPLOADS) =================
export const getMedicalRecords = (req, res) => {
  const isDemo = getModeFlag(req);
  let records = demoStore.filterByMode(demoStore.records, isDemo);

  if (req.user.role === 'patient') {
    const pid = req.user.uniquePatientId || req.user.id;
    records = records.filter((r) => r.patientId === pid || r.patientName === req.user.name);
  } else if (['doctor', 'nurse'].includes(req.user.role)) {
    demoStore.addAuditLog({
      actorId: req.user.id,
      actorRole: req.user.role,
      actorName: req.user.name,
      action: 'VIEWED_CLINICAL_RECORDS',
      resource: '/api/clinical/records',
    });
  }
  return res.json({ records });
};

export const createMedicalRecord = (req, res) => {
  const isDemo = Boolean(req.user.isDemo);
  const record = {
    _id: `rec-${Date.now()}`,
    patientId: req.body.patientId || req.user.uniquePatientId || req.user.id,
    patientName: req.body.patientName || req.user.name,
    visitType: req.body.visitType || 'OPD',
    doctorId: req.user.role === 'doctor' ? req.user.id : req.body.doctorId || '',
    doctorName: req.user.role === 'doctor' ? req.user.name : req.body.doctorName || 'Authorized Clinician',
    department: req.body.department || 'General Medicine',
    hospitalName: req.body.hospitalName || 'Medora Apex Multispecialty (Demo)',
    chiefComplaint: req.body.chiefComplaint || '',
    diagnosis: req.body.diagnosis || '',
    treatmentPlan: req.body.treatmentPlan || '',
    approvedByDoctor: req.user.role === 'doctor',
    prescriptions: req.body.prescriptions || [],
    labOrders: req.body.labOrders || [],
    vitals: req.body.vitals || null,
    ipdDetails: req.body.ipdDetails || null,
    documents: req.body.documents || [],
    consentSharedWith: [],
    isDemo,
    createdAt: new Date().toISOString(),
  };

  demoStore.records.unshift(record);
  if (record.prescriptions?.length) {
    record.prescriptions.forEach((rx) => {
      demoStore.reminders.unshift({
        _id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        patientId: record.patientId,
        medicineName: rx.medicineName,
        dosage: `${rx.dosage} (Entered by ${record.doctorName})`,
        prescribedBy: record.doctorName,
        schedule: rx.schedule || { morning: false, afternoon: false, night: false, },
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date(Date.now() + (rx.durationDays || 7) * 86400000).toISOString().slice(0, 10),
        takenCount: 0,
        missedCount: 0,
        isDemo,
      });
    });
  }
  return res.status(201).json({ record });
};

export const uploadMedicalDocument = (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });
  const isDemo = Boolean(req.user.isDemo);
  const docRecord = {
    _id: `rec-${Date.now()}`,
    patientId: req.user.uniquePatientId || req.user.id,
    patientName: req.user.name,
    visitType: 'UploadedDocument',
    department: req.body.department || 'Patient Uploaded Record',
    chiefComplaint: req.body.title || req.file.originalname,
    diagnosis: 'Pending Doctor Review',
    approvedByDoctor: false,
    documents: [
      {
        title: req.body.title || req.file.originalname,
        fileName: req.file.filename,
        fileUrl: `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
        uploadedAt: new Date().toISOString(),
      },
    ],
    isDemo,
    createdAt: new Date().toISOString(),
  };
  demoStore.records.unshift(docRecord);
  demoStore.addAuditLog({
    actorId: req.user.id,
    actorRole: req.user.role,
    actorName: req.user.name,
    action: 'UPLOADED_MEDICAL_DOCUMENT',
    targetPatientId: docRecord.patientId,
    resource: req.file.originalname,
  });
  return res.status(201).json({ record: docRecord });
};

// ================= EMERGENCY SOS & AMBULANCE =================
export const getEmergencies = (req, res) => {
  const isDemo = getModeFlag(req);
  const list = demoStore.filterByMode(demoStore.emergencies, isDemo);
  return res.json({ emergencies: list });
};

export const triggerSOS = (req, res) => {
  const { patientName, phone, emergencyContact, gps, addressNote, severity = 'Critical', trackingMode = 'simulated' } = req.body;
  if (!gps?.lat || !gps?.lng) {
    return res.status(400).json({ message: 'Valid GPS coordinates (lat, lng) are required for Emergency SOS.' });
  }

  // Find nearest emergency-capable hospital
  const emergencyHospitals = demoStore.hospitals
    .filter((h) => h.emergencyAvailable)
    .map((h) => ({
      ...h,
      distanceKm: calculateDistanceKm(Number(gps.lat), Number(gps.lng), h.gps.lat, h.gps.lng),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const nearest = emergencyHospitals[0];
  const isDemo = req.user ? Boolean(req.user.isDemo) : true;

  const sos = {
    _id: `sos-${Date.now()}`,
    patientId: req.user?.uniquePatientId || 'GUEST-SOS',
    patientName: patientName || req.user?.name || 'Emergency Patient',
    phone: phone || req.user?.phone || 'Not provided',
    emergencyContact: emergencyContact || { name: 'Emergency Contact', phone: '112' },
    gps: { lat: Number(gps.lat), lng: Number(gps.lng), accuracy: gps.accuracy || null },
    addressNote: addressNote || '',
    severity,
    status: 'Request Created',
    ambulanceUnit: trackingMode === 'simulated' ? 'SIM-ALS-108 (Demo Simulation)' : 'Awaiting Real Dispatch Confirmation',
    ambulanceDriver: trackingMode === 'simulated' ? 'Suresh Kumar (Demo Driver)' : 'Pending',
    ambulanceLocation: {
      lat: Number(gps.lat) + 0.018,
      lng: Number(gps.lng) + 0.015,
    },
    targetHospital: nearest ? nearest.name : 'Nearest Emergency Center',
    trackingMode,
    emergencyAlertSentToContact: Boolean(emergencyContact?.phone),
    isDemo,
    createdAt: new Date().toISOString(),
  };

  demoStore.emergencies.unshift(sos);
  const notif = demoStore.addNotification({
    roleTarget: 'ambulance_operator',
    title: '🚨 EMERGENCY SOS ALERT',
    message: `${sos.patientName} requested emergency assistance near (${sos.gps.lat.toFixed(4)}, ${sos.gps.lng.toFixed(4)}).`,
    type: 'emergency',
    isDemo,
  });

  req.app.get('io')?.emit('sos_alert', sos);
  req.app.get('io')?.emit('notification', notif);

  return res.status(201).json({
    sos,
    nearbyEmergencyHospitals: emergencyHospitals.slice(0, 4),
    disclaimer:
      'IMPORTANT: In a life-threatening emergency in India, immediately dial 112. Simulated ambulance tracking is for demonstration only and does not dispatch a real ambulance unless connected to an active EMS service.',
  });
};

export const updateEmergencyStatus = (req, res) => {
  const idx = demoStore.emergencies.findIndex((e) => e._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Emergency request not found.' });

  const { status, ambulanceUnit, ambulanceLocation, targetHospital } = req.body;
  if (status) demoStore.emergencies[idx].status = status;
  if (ambulanceUnit) demoStore.emergencies[idx].ambulanceUnit = ambulanceUnit;
  if (ambulanceLocation) demoStore.emergencies[idx].ambulanceLocation = ambulanceLocation;
  if (targetHospital) demoStore.emergencies[idx].targetHospital = targetHospital;

  req.app.get('io')?.emit('sos_status_update', demoStore.emergencies[idx]);
  return res.json({ sos: demoStore.emergencies[idx] });
};

// ================= LABORATORY MANAGEMENT =================
export const getLabTests = (req, res) => {
  const isDemo = getModeFlag(req);
  let tests = demoStore.filterByMode(demoStore.labTests, isDemo);
  if (req.user.role === 'patient') {
    const pid = req.user.uniquePatientId || req.user.id;
    tests = tests.filter((t) => t.patientId === pid || t.patientName === req.user.name);
  }
  return res.json({ labTests: tests });
};

export const bookLabTest = (req, res) => {
  const isDemo = Boolean(req.user.isDemo);
  const test = {
    _id: `lab-${Date.now()}`,
    patientId: req.body.patientId || req.user.uniquePatientId || req.user.id,
    patientName: req.body.patientName || req.user.name,
    orderedByDoctor: req.body.orderedByDoctor || 'Self-Booked / OPD',
    testCategory: req.body.testCategory || 'Blood Test',
    testName: req.body.testName || 'Routine Diagnostic Panel',
    bookingDate: req.body.bookingDate || new Date().toISOString().slice(0, 10),
    sampleStatus: 'Pending Collection',
    doctorReviewStatus: 'Pending Review',
    results: [],
    technicianNotes: '',
    isSyntheticDemo: isDemo,
  };
  demoStore.labTests.unshift(test);
  return res.status(201).json({ labTest: test });
};

export const updateLabTest = (req, res) => {
  const idx = demoStore.labTests.findIndex((t) => t._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Lab test not found.' });
  const { sampleStatus, doctorReviewStatus, results, technicianNotes } = req.body;
  if (sampleStatus) demoStore.labTests[idx].sampleStatus = sampleStatus;
  if (doctorReviewStatus) demoStore.labTests[idx].doctorReviewStatus = doctorReviewStatus;
  if (results) demoStore.labTests[idx].results = results;
  if (technicianNotes !== undefined) demoStore.labTests[idx].technicianNotes = technicianNotes;

  req.app.get('io')?.emit('lab_update', demoStore.labTests[idx]);
  return res.json({ labTest: demoStore.labTests[idx] });
};

// ================= PHARMACY MANAGEMENT =================
export const getPharmacyInventory = (req, res) => {
  const { search } = req.query;
  let items = [...demoStore.pharmacyItems];
  if (search) {
    const q = search.toLowerCase();
    items = items.filter((i) => i.name.toLowerCase().includes(q) || i.genericName.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
  }
  return res.json({
    items,
    lowStockAlerts: items.filter((i) => i.stock <= i.lowStockThreshold),
    orders: demoStore.pharmacyOrders,
  });
};

export const updatePharmacyStock = (req, res) => {
  const idx = demoStore.pharmacyItems.findIndex((i) => i._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Medicine not found.' });
  if (req.body.stock !== undefined) demoStore.pharmacyItems[idx].stock = Number(req.body.stock);
  if (req.body.price !== undefined) demoStore.pharmacyItems[idx].price = Number(req.body.price);
  return res.json({ item: demoStore.pharmacyItems[idx] });
};

export const createPharmacyOrder = (req, res) => {
  const { items = [], prescriptionId = '' } = req.body;
  let totalAmount = 0;
  const normalizedItems = items.map((it) => {
    const med = demoStore.pharmacyItems.find((m) => m._id === it.medicineId);
    const price = med ? med.price : it.price || 50;
    totalAmount += price * (it.quantity || 1);
    return { medicineId: it.medicineId, name: med?.name || it.name, quantity: it.quantity || 1, price };
  });

  const order = {
    _id: `rxord-${Date.now()}`,
    patientId: req.user.uniquePatientId || req.user.id,
    patientName: req.user.name,
    items: normalizedItems,
    prescriptionId,
    prescriptionVerified: false,
    totalAmount,
    status: 'Pending Verification',
    isDemo: Boolean(req.user.isDemo),
    createdAt: new Date().toISOString(),
  };
  demoStore.pharmacyOrders.unshift(order);
  return res.status(201).json({ order });
};

export const verifyPharmacyOrder = (req, res) => {
  const idx = demoStore.pharmacyOrders.findIndex((o) => o._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Order not found.' });
  demoStore.pharmacyOrders[idx].status = req.body.status || 'Dispensed';
  demoStore.pharmacyOrders[idx].prescriptionVerified = true;
  demoStore.pharmacyOrders[idx].verifiedBy = req.user.name;
  return res.json({ order: demoStore.pharmacyOrders[idx] });
};

// ================= BEDS, SURGERIES, BLOOD BANK, BILLING, REMINDERS, VITALS =================
export const getBeds = (req, res) => res.json({ beds: demoStore.beds, isDemoData: true });

export const updateBed = (req, res) => {
  const idx = demoStore.beds.findIndex((b) => b._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Bed not found.' });
  demoStore.beds[idx] = { ...demoStore.beds[idx], ...req.body };
  req.app.get('io')?.emit('bed_update', demoStore.beds[idx]);
  return res.json({ bed: demoStore.beds[idx] });
};

export const getSurgeries = (req, res) => res.json({ surgeries: demoStore.surgeries });

export const createOrUpdateSurgery = (req, res) => {
  if (req.params.id) {
    const idx = demoStore.surgeries.findIndex((s) => s._id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Surgery record not found.' });
    demoStore.surgeries[idx] = { ...demoStore.surgeries[idx], ...req.body };
    return res.json({ surgery: demoStore.surgeries[idx] });
  }
  const surg = { _id: `surg-${Date.now()}`, ...req.body, isDemo: Boolean(req.user.isDemo) };
  demoStore.surgeries.unshift(surg);
  return res.status(201).json({ surgery: surg });
};

export const getBloodBanks = (req, res) => {
  const { bloodGroup } = req.query;
  res.json({
    bloodGroupFilter: bloodGroup || 'All',
    bloodBanks: demoStore.bloodBanks,
    requests: demoStore.bloodRequests,
    disclaimer: 'Real-time blood unit availability is shown only when connected to an authorized blood bank integration. Current listings represent demo data.',
  });
};

export const createBloodRequest = (req, res) => {
  const reqItem = {
    _id: `breq-${Date.now()}`,
    requesterName: req.user?.name || req.body.requesterName,
    type: req.body.type || 'Emergency Blood Request',
    bloodGroup: req.body.bloodGroup,
    units: req.body.units || 1,
    hospital: req.body.hospital,
    phone: req.body.phone,
    status: 'Submitted (Demo)',
    createdAt: new Date().toISOString(),
  };
  demoStore.bloodRequests.unshift(reqItem);
  return res.status(201).json({ request: reqItem });
};

export const getBills = (req, res) => {
  const isDemo = getModeFlag(req);
  let bills = demoStore.bills.filter((b) => (isDemo ? b.isSimulated : !b.isSimulated));
  if (req.user.role === 'patient') {
    const pid = req.user.uniquePatientId || req.user.id;
    bills = bills.filter((b) => b.patientId === pid || b.patientName === req.user.name);
  }
  return res.json({ bills });
};

export const updateBill = (req, res) => {
  const idx = demoStore.bills.findIndex((b) => b._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Invoice not found.' });
  demoStore.bills[idx] = { ...demoStore.bills[idx], ...req.body };
  return res.json({ bill: demoStore.bills[idx] });
};

export const getVitals = (req, res) => {
  return res.json({
    series: demoStore.vitalsSeries,
    disclaimer: 'Demo Mode: Simulated readings shown for demonstration. Manual or connected medical device inputs are clearly separated from simulated readings.',
  });
};

export const addVitalReading = (req, res) => {
  const { heartRate, systolic, diastolic, spo2, temp, glucose, isSimulated = false } = req.body;
  const reading = {
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    heartRate: Number(heartRate),
    systolic: Number(systolic),
    diastolic: Number(diastolic),
    spo2: Number(spo2),
    temp: Number(temp),
    glucose: Number(glucose || 100),
    isSimulated,
  };
  demoStore.vitalsSeries.push(reading);
  if (demoStore.vitalsSeries.length > 20) demoStore.vitalsSeries.shift();

  const abnormal = reading.heartRate > 110 || reading.heartRate < 50 || reading.spo2 < 93 || reading.systolic > 150;
  if (abnormal) {
    const alert = demoStore.addNotification({
      roleTarget: 'doctor',
      title: 'Abnormal Vital Reading Alert',
      message: `${req.user.name}: HR ${reading.heartRate} bpm, BP ${reading.systolic}/${reading.diastolic}, SpO2 ${reading.spo2}%.`,
      type: 'alert',
      isDemo: Boolean(req.user.isDemo),
    });
    req.app.get('io')?.emit('vital_alert', alert);
  }
  return res.status(201).json({ reading, abnormal });
};

export const getRemindersAndVaccinations = (req, res) => {
  const isDemo = getModeFlag(req);
  const pid = req.user.uniquePatientId || req.user.id;

  const reminders = demoStore.reminders.filter(
    (r) => r.patientId === pid && Boolean(r.isDemo) === isDemo
  );

  const vaccinations = demoStore.vaccinations.filter(
    (v) => v.patientId === pid && Boolean(v.isDemo) === isDemo
  );

  return res.json({ reminders, vaccinations });
};

export const logReminderDose = (req, res) => {
  const { action } = req.body;

  if (!['taken', 'missed'].includes(action)) {
    return res.status(400).json({
      message: 'Invalid action.',
    });
  }

  const pid = req.user.uniquePatientId || req.user.id;

  const reminder = demoStore.reminders.find(
    (r) => r._id === req.params.id && r.patientId === pid
  );

  if (!reminder) {
    return res.status(404).json({
      message: 'Reminder not found.',
    });
  }

  reminder.takenCount = reminder.takenCount || 0;
  reminder.missedCount = reminder.missedCount || 0;

  if (action === 'taken') reminder.takenCount += 1;
  if (action === 'missed') reminder.missedCount += 1;

  return res.json({ reminder });
};

export const getFeedbackAndNotifications = (req, res) => {
  return res.json({
    feedbacks: demoStore.feedbacks,
    notifications: demoStore.notifications,
  });
};

export const createFeedback = (req, res) => {
  const fb = {
    _id: `fb-${Date.now()}`,
    patientName: req.user?.name || 'Verified User',
    targetType: req.body.targetType || 'Hospital',
    targetName: req.body.targetName || 'Medora Apex Multispecialty (Demo)',
    rating: Number(req.body.rating || 5),
    comment: req.body.comment || '',
    date: new Date().toISOString().slice(0, 10),
    isDemo: Boolean(req.user?.isDemo),
  };
  demoStore.feedbacks.unshift(fb);
  return res.status(201).json({ feedback: fb });
};

// ================= ADMIN ANALYTICS =================
export const getAdminAnalytics = (req, res) => {
  const occupiedBeds = demoStore.beds.filter((b) => b.status === 'Occupied').length;
  const availableBeds = demoStore.beds.filter((b) => b.status === 'Available').length;
  const patientsCount = demoStore.users.filter((u) => u.role === 'patient').length;

  return res.json({
    kpis: {
      totalPatients: patientsCount + 142, // Demo aggregate
      todaysAppointments: demoStore.appointments.length + 24,
      activeDoctors: demoStore.doctors.filter((d) => d.availableToday).length,
      availableBeds,
      occupiedBeds,
      pendingConsultations: demoStore.appointments.filter((a) => ['Booked', 'Checked-In'].includes(a.status)).length,
      emergencyRequests: demoStore.emergencies.length,
      labRequests: demoStore.labTests.length,
      pharmacyLowStock: demoStore.pharmacyItems.filter((p) => p.stock <= p.lowStockThreshold).length,
      monthlyRevenueDemoINR: 1845000,
    },
    departmentStats: [
      { department: 'Cardiology', patients: 48, revenue: 420000 },
      { department: 'General Med', patients: 76, revenue: 280000 },
      { department: 'Orthopedics', patients: 39, revenue: 390000 },
      { department: 'Pediatrics', patients: 54, revenue: 210000 },
      { department: 'Neurology', patients: 31, revenue: 345000 },
      { department: 'Emergency', patients: 29, revenue: 200000 },
    ],
    appointmentTrends: [
      { day: 'Mon', opd: 42, tele: 14 },
      { day: 'Tue', opd: 48, tele: 18 },
      { day: 'Wed', opd: 51, tele: 22 },
      { day: 'Thu', opd: 45, tele: 19 },
      { day: 'Fri', opd: 56, tele: 25 },
      { day: 'Sat', opd: 61, tele: 20 },
    ],
    isDemoAnalytics: true,
    users: demoStore.users.map(({ password, ...rest }) => rest),
  });
};
