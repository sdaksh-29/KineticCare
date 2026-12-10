# KineticCare — AI-Assisted Home Physiotherapy & Rehab Platform

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?style=flat-square)](.github/workflows/ci.yml)
[![Stack](https://img.shields.io/badge/Stack-MERN%20%2B%20MediaPipe%20%2B%20Three.js-0ea5e9?style=flat-square)](#tech-stack)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20On--Device%20AI-16a34a?style=flat-square)](#architecture)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**KineticCare** is a privacy-first, browser-based physiotherapy and rehabilitation platform. Using **MediaPipe Pose** (33 body landmarks) and **Three.js (WebGL)** directly inside the user's browser, it tracks joint angles in real time, counts and scores repetitions across **6 rehabilitation exercises**, and provides audio coaching — **without ever uploading webcam video to a server**.

---

## Key Features

- **Zero-Server-GPU Edge AI:** MediaPipe Pose + Three.js joint rings run 100% client-side, eliminating video-streaming bandwidth and server GPU bottlenecks while preserving patient privacy.
- **Biomechanics & Rep Scoring Engine:**
  - Vector dot-product joint-angle calculation with `0.55` landmark-visibility filtering.
  - Bent/straight rep-counting state machine across **6 exercises** (*Bicep Curl, Squat, Seated Knee Extension, Lateral Shoulder Raise, Standing Hip Abduction, Elbow Flexion*).
  - **0–100 Rep Quality Score:** `70%` Range-of-Motion (ROM) + `30%` Speed Control (`1.2s–8.0s` ideal tempo) + Web Speech API voice coaching.
- **Full-Stack Clinical Workflows (MERN + RBAC):**
  - Stateless **JWT (7-day)** + **bcrypt** authentication with **Patient, Therapist, and Admin** roles.
  - Therapist weekly availability + exception dates, slot-based appointment booking with a **MongoDB compound unique index** preventing double-booking race conditions.
  - Custom rehabilitation programs, daily progress charts (**Recharts**), streak tracking, and server-side payload clamping (`0–180°` angles, `0–100` scores).

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS, React Router, Recharts, Axios |
| **In-Browser AI & 3D** | MediaPipe Pose (33 landmarks), Three.js (WebGL), Web Speech API, `postMessage` iframe bridge |
| **Backend** | Node.js, Express.js, Helmet, CORS, bcryptjs, JSON Web Tokens (JWT) |
| **Database** | MongoDB, Mongoose (indexed schemas + partial unique booking index) |
| **DevOps & Deployment** | Docker, Docker Compose, Vercel, GitHub Actions CI |

---

## Project Structure

```text
KineticCare/
├── backend/                  # Express REST API, Mongoose models, auth & validation
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/auth.js
│   │   ├── models/           # User, Appointment, Availability, Program, ExerciseSession, Notification
│   │   ├── routes/           # /api/auth, /appointments, /sessions, /progress, /programs, /therapists
│   │   ├── utils/            # validation, slot computation, daily streak
│   │   └── server.js
│   └── tests/backend.test.mjs
├── frontend/                 # React 19 + Vite SPA
│   ├── public/exercise.html  # Standalone MediaPipe Pose + Three.js WebGL tracker (iframe)
│   ├── src/
│   │   ├── api/client.js
│   │   ├── pages/            # Auth, Dashboard, LiveSession, Progress, Appointments, Therapist
│   │   └── utils/poseMath.js # Vector angle math, visibility filter, RepTracker, 70/30 scorer
│   └── tests/poseMath.test.mjs
├── docker-compose.yml
└── .github/workflows/ci.yml
```

---

## Quick Start

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Run Automated Tests
```bash
cd backend && npm test
cd ../frontend && npm test
```

### 4. Docker Compose (MongoDB + Backend)
```bash
docker compose up --build
```

---

## Author

**Daksh Sharma** — B.Tech Information Technology, J.C. Bose University of Science & Technology, YMCA  
[GitHub](https://github.com/sdaksh-29) • [LinkedIn](https://www.linkedin.com/in/daksh-sharma-4b500924a/) • [Portfolio](https://portfolio-zeta-blush-16.vercel.app/)
