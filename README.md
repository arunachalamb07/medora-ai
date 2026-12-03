# MEDORA AI — Next-Generation Intelligent Healthcare Ecosystem

> **"Your Health. Our Intelligence. One Connected Healthcare Ecosystem."**

MEDORA AI is a full-stack, role-secured healthcare ecosystem built with **React.js, Vite, Tailwind CSS, Framer Motion, Recharts, Leaflet/OpenStreetMap, Node.js, Express, Socket.IO, MongoDB/Mongoose, and Gemini AI**.

---

## Key Capabilities
- **7-Role RBAC Authentication (JWT + bcryptjs)**: Patient, Doctor, Nurse, Hospital Administrator, Pharmacist, Laboratory Staff, and Ambulance/Emergency Operator.
- **Intelligent Doctor Discovery & Recommendation Engine**: Covers 20 medical specialties with transparent ranking explanations, GPS distance scoring, filters, and side-by-side comparison of up to 3 doctors.
- **GPS Live Healthcare Discovery (OpenStreetMap + Leaflet)**: Browser geolocation permission with manual location fallback, live Overpass API nearby POIs, distance calculation, and directions.
- **Emergency SOS & Ambulance Tracking**: 1-tap SOS with India **112** emergency call integration, nearby emergency hospitals, real-time Socket.IO dispatch alerts, and clearly labeled simulated ambulance tracking.
- **Bilingual MEDORA AI Assistant (English & Tamil)** & **AI Medical Report Analyzer (OCR + Reference Ranges)**: Built-in clinical safety guardrails (never diagnoses, never prescribes Rx drugs, detects emergency red flags).
- **Complete Hospital Workflows**: OPD/IPD records, Digital Token Queue, Lab Management, Pharmacy Stock & Prescription Verification, Bed/ICU Management, Surgery Pre-Op Checklists, Blood Bank, Telemedicine, Billing & Insurance PDF downloads, Medicine Reminders, Vitals Monitoring, and Consent Audit Logs.
- **Strict Demo vs Real Data Isolation**: Runs seamlessly out of the box with zero paid API keys in **Demo Mode**, and upgrades cleanly when `MONGO_URI` and `GEMINI_API_KEY` are configured.

---

## Quick Start

### 1. Configure Environment (Optional)
Copy `.env.example` to `backend/.env` if you want to supply `MONGO_URI` or `GEMINI_API_KEY`. Without `.env`, the backend automatically runs in **Isolated Demo Store Mode**.

### 2. Install Dependencies
```bash
npm run install:backend
npm run install:frontend
```

### 3. Start Backend & Frontend
Terminal 1 (Backend on port `5000`):
```bash
npm run dev:backend
```

Terminal 2 (Frontend on port `5173`):
```bash
npm run dev:frontend
```

---

## Demo Login Accounts (Password: `Medora@2026`)
| Role | Email |
| :--- | :--- |
| Patient | `patient@medora.ai` |
| Doctor | `doctor@medora.ai` |
| Nurse | `nurse@medora.ai` |
| Hospital Admin | `admin@medora.ai` |
| Pharmacist | `pharmacist@medora.ai` |
| Lab Staff | `lab@medora.ai` |
| Ambulance Operator | `ambulance@medora.ai` |
