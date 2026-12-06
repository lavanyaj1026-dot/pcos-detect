# CycleSense — AI-Powered PCOD/PCOS Risk Screening & Women's Wellness Platform

CycleSense is a full-stack, production-grade web application designed for early PCOD/PCOS risk screening, cycle tracking, symptom monitoring, hydration alerts, doctor consultations, and downloadable health report generation.

---

## 🎨 Design System & Visual Identity

- **Base Color**: Matte Black (`#0A0A0C`)
- **Primary Accent**: Hot Pink / Magenta (`#FF2E92` / `#E6007A`)
- **Liquid Metal Accents**: Chrome metallic silver gradients (`#C0C0C0` -> `#E8E8E8` -> `#9A9A9A`) on cards, buttons, and borders.
- **Custom Lightning Bolt Cursor**: Small lightning bolt cursor icon with real-time **pink lightning spark particle bursts** on click and hover.
- **Sound Design**: Built-in **Web Audio API Synthesizer** generating distinct audio alerts for hydration reminders, period prediction warnings, and doctor bookings.
- **Glassmorphism Data Cards**: Frosted-glass cards with subtle metallic sheen, pink border glow, hover expand, and tooltips.

---

## 🏗 System Architecture

```
pcos-detect/
├── ml-service/      # Python FastAPI Microservice + Trained Scikit-Learn Model
├── backend/         # Node.js + Express REST API + SQLite Database + PDF Report Generator
└── frontend/        # React + Vite + Tailwind CSS + Framer Motion + Recharts
```

---

## 🚀 Quick Setup & Local Execution

### 1. Start Python ML Microservice (Port 8000)
```bash
cd ml-service
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
python train_model.py
uvicorn app:app --reload --port 8000
```
> ML microservice runs at: `http://localhost:8000`

### 2. Start Node.js Express REST API Backend (Port 5000)
```bash
cd backend
npm install
npm run seed
npm start
```
> REST API runs at: `http://localhost:5000`

### 3. Start React Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
> Web Application opens at: `http://localhost:5173`

---

## 📋 Features Checklist

- [x] **PCOD/PCOS ML Risk Screening**: Trained Random Forest model calculating Risk Score (Low, Moderate, High) with confidence & factor analysis.
- [x] **Period & Cycle Tracker**: Calendar logging, 21-35 day irregularity warning, ML period prediction date, Recharts trend graph.
- [x] **Symptom Tracker**: Quick-tap sliders/icon toggles for hirsutism, acne, skin darkening, weight, mood, bloating.
- [x] **Hydration Tracker**: 3-hour recurring buzzer notification system, daily liquid progress ring.
- [x] **Doctor Consultation Module**: Verified doctors directory, slot booking modal, simulated teleconsult video room.
- [x] **Downloadable PDF Health Report**: One-click PDF generator summarizing risk metrics, cycle history, and symptom summary for rural/offline clinical visits.
- [x] **Custom Lightning Cursor & Particles**: Interactive HTML5 particle burst effect.
- [x] **Web Audio API Synthesizer**: Native browser sound alerts without missing file dependencies.
