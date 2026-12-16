# Smart Complaint Management System (MERN)

A full-stack civic grievance and complaint management platform built with **MongoDB, Express.js, React (Vite), Node.js, Tailwind CSS, and Recharts**.

Citizens can submit complaints with photo/PDF attachments and track every status change on a chronological timeline. Administrators manage departments, categories, and users, monitor analytics charts, and assign complaints to officers. Department officers update assigned complaints with remarks until resolution.

---

## Features

- **Role-Based Authentication & Authorization (JWT + bcryptjs)**
  - Roles: `citizen`, `officer`, `admin`
  - Officer registration linked to a specific department
  - Protected API routes and frontend `ProtectedRoute` guards
- **Citizen Portal**
  - Summary KPI cards (`Total`, `Pending`, `In Progress`, `Resolved`)
  - Submit complaints with department-filtered categories, priority, location, and up to 3 attachments (JPG/PNG/WEBP/PDF, max 5MB each) with live preview
  - Search, status filter, pagination, and vertical complaint status timeline
- **Admin Console**
  - Live analytics dashboard with Recharts: Status Pie Chart, Department Bar Chart, 6-Month Trend Line Chart, Priority Bar Chart, and Average Resolution Time
  - Filterable complaints table (status, department, category, priority, date range, search) with department-filtered officer assignment modal
  - Full CRUD for Departments and Categories
  - User management to activate/deactivate citizen and officer accounts
- **Officer Portal**
  - Assigned workload summary cards and filterable assigned complaints table
  - Validated status transitions (`Assigned -> In Progress -> Resolved -> Closed`, etc.) with mandatory remarks appended to the timeline

---

## Folder Structure

```text
WebDevProject/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, Department, Category, Complaint, Admin, Officer, Stats
│   ├── middleware/      # JWT protect, role check, multer upload, validation, error handler
│   ├── models/          # User, Department, Category, Complaint, Counter
│   ├── routes/          # Express routers
│   ├── uploads/         # Uploaded attachment files
│   ├── utils/           # Seed script, JWT generator, status transition rules
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, Sidebar, Timeline, Badges, Modals, Pagination
│   │   ├── context/     # AuthContext
│   │   ├── layouts/     # DashboardLayout
│   │   ├── pages/       # Public, Citizen, Admin, and Officer pages
│   │   ├── services/    # Axios client & API service modules
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with v24.14.0)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

---

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` if needed, then seed the database:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

The API server runs on `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The React app runs on `http://localhost:5173`.

---

## Environment Variables

### `backend/.env`

| Variable | Description | Default |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/smart_complaint_db` |
| `JWT_SECRET` | Secret key for signing JWTs | *(change in production)* |
| `JWT_EXPIRE` | Token expiration duration | `7d` |
| `CLIENT_URL` | Allowed CORS frontend origin | `http://localhost:5173` |

### `frontend/.env`

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |
| `VITE_UPLOADS_URL` | Base URL for static uploaded files | `http://localhost:5000` |

---

## Default Login Credentials (Seeded)

| Role | Email | Password | Department |
|---|---|---|---|
| **Admin** | `admin@example.com` | `password123` | — |
| **Officer 1** | `officer1@example.com` | `password123` | Public Works & Roads |
| **Officer 2** | `officer2@example.com` | `password123` | Water Supply & Sanitation |
| **Officer 3** | `officer3@example.com` | `password123` | Electricity & Streetlights |
| **Citizens 1–5** | `citizen1@example.com` … `citizen5@example.com` | `password123` | — |

---

## API Endpoint Reference

### Auth & Public Metadata
- `POST /api/auth/register` — Register citizen, officer (with `department`), or admin
- `POST /api/auth/login` — Authenticate and return JWT + user profile
- `GET /api/auth/me` — Get current authenticated user
- `GET /api/departments` — List all departments (public)
- `GET /api/categories` — List categories, optional `?department=<id>` (public)

### Citizen (`/api/complaints`)
- `POST /api/complaints` — Submit a complaint (`multipart/form-data`, up to 3 files)
- `GET /api/complaints/my` — List own complaints (`?status=`, `?search=`, `?page=`, `?limit=`)
- `GET /api/complaints/:id` — Complaint detail with full timeline (owner, assigned officer, or admin)

### Admin (`/api/admin`)
- `GET /api/admin/complaints` — All complaints with filters (`status`, `department`, `category`, `priority`, `startDate`, `endDate`, `search`, `page`, `limit`)
- `GET /api/admin/stats` — Totals by status, department, category, priority, 6-month trend, average resolution time
- `PUT /api/admin/complaints/:id/assign` — Assign complaint to a department officer (`{ officerId, remark }`)
- `GET / POST / PUT /:id / DELETE /:id` `/api/admin/departments` — Department CRUD
- `GET / POST / PUT /:id / DELETE /:id` `/api/admin/categories` — Category CRUD
- `GET /api/admin/officers` — List officers (`?department=`, `?isActive=`)
- `GET /api/admin/users` — List all users (`?role=`, `?search=`, `?isActive=`)
- `PATCH /api/admin/users/:id` — Activate or deactivate a user account

### Officer (`/api/officer`)
- `GET /api/officer/complaints` — List complaints assigned to logged-in officer
- `GET /api/officer/complaints/:id` — Assigned complaint detail + allowed next statuses
- `PUT /api/officer/complaints/:id/status` — Update complaint status with remark (`{ status, remark }`)
- `GET /api/officer/stats` — Officer's assigned complaint counts by status
