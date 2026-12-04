import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import FloatingAIChatbot from './components/FloatingAIChatbot';

// Public & Discovery Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import FindDoctorsPage from './pages/FindDoctorsPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import CompareDoctorsPage from './pages/CompareDoctorsPage';
import FindHospitalsPage from './pages/FindHospitalsPage';
import GpsMapPage from './pages/GpsMapPage';
import EmergencySosPage from './pages/EmergencySosPage';
import AiReportAnalyzerPage from './pages/AiReportAnalyzerPage';
import AiAssistantPage from './pages/AiAssistantPage';

// Role-Based Dashboards (7 Roles)
import PatientDashboard from './dashboards/PatientDashboard';
import DoctorDashboard from './dashboards/DoctorDashboard';
import NurseDashboard from './dashboards/NurseDashboard';
import AdminDashboard from './dashboards/AdminDashboard';
import PharmacistDashboard from './dashboards/PharmacistDashboard';
import LabDashboard from './dashboards/LabDashboard';
import AmbulanceDashboard from './dashboards/AmbulanceDashboard';

// Clinical & Hospital Operations Pages
import AppointmentBookingPage from './pages/AppointmentBookingPage';
import QueueManagementPage from './pages/QueueManagementPage';
import MedicalHistoryPage from './pages/MedicalHistoryPage';
import MedicalReportsPage from './pages/MedicalReportsPage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import PharmacyPage from './pages/PharmacyPage';
import LaboratoryPage from './pages/LaboratoryPage';
import PatientMonitoringPage from './pages/PatientMonitoringPage';
import BloodBankPage from './pages/BloodBankPage';
import BedManagementPage from './pages/BedManagementPage';
import SurgeryManagementPage from './pages/SurgeryManagementPage';
import InsurancePage from './pages/InsurancePage';
import BillingPage from './pages/BillingPage';
import TelemedicinePage from './pages/TelemedicinePage';
import MedicineReminderPage from './pages/MedicineReminderPage';
import VaccinationPage from './pages/VaccinationPage';
import FeedbackPage from './pages/FeedbackPage';
import NotificationsPage from './pages/NotificationsPage';
import UserProfilePage from './pages/UserProfilePage';
import AdminSettingsPage from './pages/AdminSettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/find-doctors" element={<FindDoctorsPage />} />
          <Route path="/doctors/:id" element={<DoctorProfilePage />} />
          <Route path="/compare-doctors" element={<CompareDoctorsPage />} />
          <Route path="/find-hospitals" element={<FindHospitalsPage />} />
          <Route path="/gps-map" element={<GpsMapPage />} />
          <Route path="/emergency-sos" element={<EmergencySosPage />} />
          <Route path="/ai-report-analyzer" element={<AiReportAnalyzerPage />} />
          <Route path="/ai-assistant" element={<AiAssistantPage />} />

          {/* 7 Role-Based Protected Dashboards */}
          <Route path="/dashboard/patient" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/doctor" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/nurse" element={<ProtectedRoute allowedRoles={['nurse']}><NurseDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/pharmacist" element={<ProtectedRoute allowedRoles={['pharmacist']}><PharmacistDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/lab" element={<ProtectedRoute allowedRoles={['lab_staff']}><LabDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/ambulance" element={<ProtectedRoute allowedRoles={['ambulance_operator']}><AmbulanceDashboard /></ProtectedRoute>} />

          {/* Protected Clinical & Hospital Modules */}
          <Route path="/appointments" element={<ProtectedRoute><AppointmentBookingPage /></ProtectedRoute>} />
          <Route path="/queue-management" element={<ProtectedRoute><QueueManagementPage /></ProtectedRoute>} />
          <Route path="/medical-history" element={<ProtectedRoute><MedicalHistoryPage /></ProtectedRoute>} />
          <Route path="/medical-reports" element={<ProtectedRoute><MedicalReportsPage /></ProtectedRoute>} />
          <Route path="/prescriptions" element={<ProtectedRoute><PrescriptionsPage /></ProtectedRoute>} />
          <Route path="/pharmacy" element={<ProtectedRoute><PharmacyPage /></ProtectedRoute>} />
          <Route path="/laboratory" element={<ProtectedRoute><LaboratoryPage /></ProtectedRoute>} />
          <Route path="/patient-monitoring" element={<ProtectedRoute><PatientMonitoringPage /></ProtectedRoute>} />
          <Route path="/blood-bank" element={<ProtectedRoute><BloodBankPage /></ProtectedRoute>} />
          <Route path="/bed-management" element={<ProtectedRoute allowedRoles={['admin', 'doctor', 'nurse']}><BedManagementPage /></ProtectedRoute>} />
          <Route path="/surgery-management" element={<ProtectedRoute allowedRoles={['admin', 'doctor', 'nurse']}><SurgeryManagementPage /></ProtectedRoute>} />
          <Route path="/insurance" element={<ProtectedRoute><InsurancePage /></ProtectedRoute>} />
          <Route path="/billing" element={<ProtectedRoute><BillingPage /></ProtectedRoute>} />
          <Route path="/telemedicine" element={<ProtectedRoute><TelemedicinePage /></ProtectedRoute>} />
          <Route path="/medicine-reminders" element={<ProtectedRoute><MedicineReminderPage /></ProtectedRoute>} />
          <Route path="/vaccinations" element={<ProtectedRoute><VaccinationPage /></ProtectedRoute>} />
          <Route path="/feedback" element={<ProtectedRoute><FeedbackPage /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><UserProfilePage /></ProtectedRoute>} />
          <Route path="/admin-settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSettingsPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <FloatingAIChatbot />
      </BrowserRouter>
    </AuthProvider>
  );
}
