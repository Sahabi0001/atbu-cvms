# ATBU Commercial Vehicle Registration & Task Management System (CVMS)

A full-stack, role-based web system for registering and tracking commercial
vehicles (shuttle buses, conventional Keke NAPEP, and solar-powered Keke
NAPEP) and their drivers across ATBU's Gubi and Yelwa campuses — built per
the project proposal's three-tier architecture.

**Stack**
- Frontend: React.js (Vite) + React Router
- Backend: Node.js + Express.js, RESTful API
- Database: MySQL
- Auth: Email + password, bcrypt-hashed, JWT sessions, role-based access control

**Roles**
- **Admin** — registers/edits/removes vehicles and drivers, verifies driver
  documents, manages routes, views system-wide reports.
- **Transport & Security Office** — looks up any vehicle/driver to confirm
  registration status, assigns trips/tasks, tracks the trip log.
- **Driver** — sees their assigned vehicle, current task, and task history;
  can start and complete trips.

---

## 1. Prerequisites

- Node.js 18+ and npm
- MySQL 8.0+ (or MariaDB 10.5+) running locally or reachable over the network

---

## 2. Set up the database

```bash
mysql -u root -p < backend/database/schema.sql
mysql -u root -p < backend/database/seed.sql
```

This creates the `atbu_cvms` database with all tables, and seeds it with
sample vehicles, drivers, routes, trips, and login accounts.

**Demo accounts (password for all: `Password123!`)**

| Role   | Email                          |
|--------|---------------------------------|
| Admin  | admin@atbu.edu.ng               |
| Office | transport@atbu.edu.ng           |
| Driver | musa.idris@atbu.edu.ng          |
| Driver | grace.danladi@atbu.edu.ng       |
| Driver | chinedu.okafor@atbu.edu.ng      |

> Change these passwords (and the JWT secret) before using this anywhere
> beyond a local demo or academic evaluation.

---

## 3. Run the backend API

```bash
cd backend
cp .env.example .env
# edit .env — set your MySQL credentials and a long random JWT_SECRET
npm install
npm run dev        # starts on http://localhost:4000 (auto-restarts on change)
# or: npm start     # plain node, no auto-restart
```

Health check: `GET http://localhost:4000/api/health` should return `{"status":"ok"}`.

---

## 4. Run the frontend

```bash
cd frontend
cp .env.example .env
# edit .env if your API isn't on the default http://localhost:4000/api
npm install
npm run dev         # starts on http://localhost:5173
```

Open `http://localhost:5173` in your browser and sign in with one of the
demo accounts above.

---

## 5. Project structure

```
campus-vehicle-system/
├── backend/
│   ├── database/
│   │   ├── schema.sql        # table definitions
│   │   └── seed.sql          # sample data + demo login accounts
│   ├── src/
│   │   ├── config/db.js      # MySQL connection pool
│   │   ├── middleware/       # JWT auth, role guard, error handler
│   │   ├── controllers/      # business logic per resource
│   │   ├── routes/           # Express route definitions
│   │   ├── utils/            # ID generation helpers
│   │   └── server.js         # app entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/client.js         # axios instance + auth interceptor
    │   ├── context/              # Auth, Toast, PageHeader contexts
    │   ├── hooks/useBackStack.js # in-app "back button" history stack
    │   ├── components/
    │   │   ├── shell/            # Logo, TopBar, Sidebar, Footer, AppShell
    │   │   └── ui/               # Badge, RouteLine, Modal
    │   ├── pages/
    │   │   ├── admin/            # Dashboard, Vehicles, Drivers, Routes, Reports
    │   │   ├── office/           # Dashboard, Verify, Assign, Trips
    │   │   └── driver/           # Dashboard, Tasks, Vehicle, Profile
    │   ├── App.jsx                # route definitions
    │   └── main.jsx               # React entry point
    ├── .env.example
    └── package.json
```

---

## 6. Interface conventions (applies to every page)

- **Logo** — top-left of the header, on every screen.
- **Logout** — top-right of the header, on every screen.
- **Back button** — next to the page title on every page; it retraces your
  in-app navigation (not just the browser's history) and is disabled when
  there is nowhere to go back to.
- **Footer** — fixed at the bottom of every page.

---

## 7. Creating additional login accounts

New logins (admin, office, or driver) can only be created by an existing
admin, via:

```
POST /api/auth/register
Authorization: Bearer <admin's JWT>
{
  "name": "New Officer",
  "email": "new.officer@atbu.edu.ng",
  "password": "SomeStrongPassword!",
  "role": "office"
}
```

For a `driver` role account, also include the `driverId` of an existing
row in the `drivers` table (create the driver record first from the Admin →
Drivers page, then create their login).

A simple way to call this from the terminal once the API is running:

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@atbu.edu.ng","password":"Password123!"}'
# copy the returned token, then:
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"name":"New Officer","email":"new.officer@atbu.edu.ng","password":"Str0ngPass!","role":"office"}'
```

---

## 8. Notes on scope

Per the project proposal, this build covers registration, verification, and
trip/task assignment for the three vehicle categories across the Gubi and
Yelwa campuses. Fare payment processing and vehicle maintenance scheduling
are explicitly out of scope. Document uploads (e.g. license photo scans) are
not implemented — verification is recorded as a status field only.
