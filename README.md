# The Open Path

An accessibility-first campus navigation web application for MNNIT Allahabad.

Students with accessibility needs (wheelchair users, low vision, temporary injuries, etc.) can inspect which campus locations are accessible (ramps, lifts, stairs, entrances), find accessible routes across campus, and report physical barriers (blocked paths, broken ramps or lifts, construction) with photos. Community members can confirm or dispute reports, and administrators review and resolve them.

## Tech Stack

- **Frontend:** React, Vite, React Router, Axios, Leaflet (`react-leaflet`) with OpenStreetMap tiles
- **Backend:** Node.js, Express, MongoDB Atlas & Mongoose, JWT (`jsonwebtoken`, `bcryptjs`), `multer` for image uploads

## Project Structure

```text
The-Open-Path/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/seedLocations.js
│   ├── utils/generateToken.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── styles/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Setup (Baseline)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI and JWT_SECRET in .env
npm install
npm run dev
```

To seed the initial MNNIT Allahabad campus locations (approximate coordinates):

```bash
npm run seed
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server runs on `http://localhost:5173` and proxies `/api` and `/uploads` requests to `http://localhost:5000`.
