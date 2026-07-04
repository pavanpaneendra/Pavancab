# Ucab — MERN Cab Booking System

A full-stack cab booking application built with **MongoDB, Express, React, and Node.js**.
Riders book cabs, see live fare estimates, track their trip from pickup to drop-off, and pay
online. Drivers register their vehicle, go online, accept nearby requests, and run the trip
through to completion.

## Project structure

```
ucab-mern/
├── backend/          Express + MongoDB API
│   ├── config/        DB connection
│   ├── models/         User, Driver, Ride, Payment (Mongoose schemas)
│   ├── middleware/     JWT auth + role-based access control
│   ├── controllers/    Business logic per resource
│   ├── routes/         REST endpoints
│   └── server.js
└── frontend/          React client
    ├── src/
    │   ├── api/         Axios instance with auth interceptor
    │   ├── context/      AuthContext (login/register/session)
    │   ├── components/   Navbar, PrivateRoute
    │   ├── pages/        Landing, Login, Register, Dashboards
    │   └── styles/       Design-token driven CSS
```

## Features (per project spec)

- **Environment & setup**: Node/Express backend, React frontend, `.env` driven config.
- **Database design**: MongoDB collections — Users, Drivers, Rides, Payments.
- **Application development**: registration/login for users and drivers, cab booking & ride
  management, nearby-cab search with fare estimation, real-time ride tracking, online payment
  and receipt generation, booking history.
- **Role-based security**: JWT auth, bcrypt password hashing, `user` / `driver` / `admin` roles
  with restricted route access.
- **Frontend integration**: React Router, Axios, responsive design, live-updating ride/tracking UI.
- **Testing & validation**: Postman collection recommended for API testing (see below).

## Getting started

### 1. Backend

```bash
cd backend
cp .env.example .env      # edit MONGO_URI / JWT_SECRET as needed
npm install
npm run dev                # or: npm start
```

Requires a running MongoDB instance (local `mongod` or a MongoDB Atlas connection string).

### 2. Frontend

```bash
cd frontend
cp .env.example .env       # set REACT_APP_API_URL if backend isn't on localhost:5000
npm install
npm start
```

The app runs at `http://localhost:3000` and talks to the API at `http://localhost:5000/api`.

## API overview

| Method | Endpoint                        | Description                        |
|--------|----------------------------------|-------------------------------------|
| POST   | /api/auth/register               | Rider signup                        |
| POST   | /api/auth/login                  | Rider login                         |
| POST   | /api/auth/driver/register         | Driver signup                       |
| POST   | /api/auth/driver/login            | Driver login                        |
| GET    | /api/auth/me                     | Current session profile             |
| GET    | /api/drivers/nearby               | Nearby available drivers            |
| PATCH  | /api/drivers/availability          | Driver online/offline toggle        |
| POST   | /api/rides/estimate               | Fare estimate for a trip            |
| POST   | /api/rides                        | Book a ride                         |
| GET    | /api/rides/history                | Ride history (user or driver)       |
| GET    | /api/rides/requests               | Open ride requests (driver)         |
| GET    | /api/rides/:id                    | Ride details (for live tracking)    |
| PATCH  | /api/rides/:id/accept              | Driver accepts a ride                |
| PATCH  | /api/rides/:id/status               | Update ride status                  |
| POST   | /api/payments                      | Pay for a completed ride            |
| GET    | /api/payments/history               | Payment history                     |

## Design notes

The UI uses a dark, ink-navy palette with a taxi-yellow signature accent and a teal accent for
live/tracking states — grounded in the cab-meter and route-map motifs rather than a generic
template. A recurring "route line" element (pickup pin → dashed path → drop-off pin) threads
through the landing page, booking flow, and tracking screen to visually tie the whole trip
together.
