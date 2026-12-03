import { Router } from 'express';
import { getDoctors, getDoctorById, compareDoctors, getHospitals } from '../controllers/doctorHospitalController.js';

const router = Router();

router.get('/doctors', getDoctors);
router.get('/doctors/compare', compareDoctors);
router.get('/doctors/:id', getDoctorById);
router.get('/hospitals', getHospitals);

export default router;
