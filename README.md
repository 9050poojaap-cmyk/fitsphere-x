# FitSphere X – Adaptive Gamified Fitness Intelligence Platform

Production-grade **MERN** SaaS fitness platform with:
- Secure auth (JWT + bcrypt) and protected APIs
- Health profile with BMI + calorie recommendations
- Workout / diet / weight tracking
- Duolingo-style gamification (streaks, XP/levels, achievements, missions)
- Discipline score + behavior insights + adaptive missions
- Analytics dashboard with charts + activity timeline

## Repo layout
- `backend/` Node.js + Express + MongoDB (Mongoose)
- `frontend/` React + Tailwind + charts

## Local development
### 1) Prereqs
- Node.js 18+ (recommended 20+)
- MongoDB running locally **or** a MongoDB Atlas connection string

### 2) Setup
From repo root:
```bash
npm install
```

Create `backend/.env`:
```bash
MONGODB_URI=mongodb://127.0.0.1:27017/fitspherex
JWT_SECRET=change-me-to-a-long-random-secret
CLIENT_ORIGIN=http://localhost:5173
PORT=5000
```

### 3) Run
```bash
npm run dev
```

- API: `http://localhost:5000`
- Web: `http://localhost:5173`

## Notes
- This codebase follows a modular, service-oriented backend design and a dashboard-style React frontend.
- Seed/demo data helpers can be added later if you want a “click-to-try” demo experience.

