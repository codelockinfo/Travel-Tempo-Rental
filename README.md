# Happy Traveller – Travel Tempo Rental

**Happy Traveller – Tempo Rental Near You** is a mobile-first web application for finding, listing, and managing tempo rentals.

## Project Structure

```text
Travel-Tempo-Rental/
├── frontend/               # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── cards/
│   │   │   ├── common/
│   │   │   ├── forms/
│   │   │   └── layout/
│   │   ├── constants/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── AddReview/
│   │   │   ├── AddTempo/
│   │   │   ├── Home/
│   │   │   ├── MyVehicles/
│   │   │   ├── NearbyTempos/
│   │   │   ├── Onboarding/
│   │   │   ├── SearchFilter/
│   │   │   ├── Settings/
│   │   │   ├── SplashScreen/
│   │   │   └── TempoDetails/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── backend/                # Node.js + Express + MySQL REST API
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── uploads/
│   ├── .env.example
│   └── package.json
└── database/               # MySQL schema and seed scripts
    ├── schema.sql
    └── seed.sql
```

## Prerequisites

- Node.js (v18+ recommended)
- npm
- MySQL 8.0+

## 1. Database Setup

Run the schema and seed SQL files in your MySQL server:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

This creates the `travel_tempo_rental` database with `users`, `vehicles`, and `reviews` tables and realistic Surat, Gujarat demo data.

## 2. Backend Setup & Run

```bash
cd backend
cp .env.example .env
# Update DB_USER, DB_PASSWORD, DB_HOST, DB_NAME in .env if needed
npm install
npm run dev
```

The backend runs on `http://localhost:5000` (health endpoint: `GET /api/health`).

## 3. Frontend Setup & Run

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.
