# Smart Leads Dashboard

A production-ready full-stack CRM application for managing sales leads, built with the MERN stack and TypeScript throughout.

![Smart Leads Dashboard](https://img.shields.io/badge/Stack-MERN-4f46e5?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## Features

- **JWT Authentication** — Register, login, protected routes, auto-redirect
- **Role-Based Access** — Admin sees all leads; Sales users see only their own
- **Full Leads CRUD** — Create, read, update, delete with validation
- **Advanced Filtering** — Filter by status, source; search by name/email; sort latest/oldest
- **Backend Pagination** — 10 leads per page with full metadata
- **Debounced Search** — 400 ms debounce to avoid API hammering
- **CSV Export** — One-click download of all visible leads
- **Responsive UI** — Mobile-first design with collapsible sidebar
- **Grid / Table View** — Toggle between card grid and data table
- **Loading / Error / Empty States** — Every async state handled gracefully

---

## Tech Stack

### Backend
| Tech | Purpose |
|------|---------|
| Node.js + Express | HTTP server |
| TypeScript (strict) | Type safety |
| MongoDB + Mongoose | Database + ODM |
| JWT + bcryptjs | Auth + password hashing |
| express-validator | Request validation |
| helmet + cors | Security headers |
| express-rate-limit | Rate limiting |
| winston | Structured logging |
| morgan | HTTP request logging |

### Frontend
| Tech | Purpose |
|------|---------|
| React 18 + TypeScript | UI framework |
| Vite | Build tool |
| TailwindCSS | Utility-first styling |
| React Router v6 | Client-side routing |
| TanStack Query v5 | Server state management |
| Zustand | Auth state (client) |
| React Hook Form + Zod | Form handling + validation |
| Axios | HTTP client with interceptors |
| react-hot-toast | Toast notifications |
| lucide-react | Icon library |

---

## Project Structure

```
smart-leads-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/       # Auth, error handling, validation
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routers
│   │   ├── services/        # Business logic layer
│   │   ├── types/           # Shared TypeScript interfaces
│   │   ├── utils/           # Logger, API response helpers
│   │   ├── validations/     # express-validator chains
│   │   └── index.ts         # App entry point
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance + typed API calls
│   │   ├── components/
│   │   │   ├── layout/      # AppLayout, Sidebar, PageHeader
│   │   │   ├── leads/       # LeadCard, LeadRow, LeadForm, Filters
│   │   │   └── ui/          # Button, Input, Select, Badge, Dialog…
│   │   ├── hooks/           # useLeads, useDebounce
│   │   ├── pages/           # LoginPage, RegisterPage, Dashboard…
│   │   ├── store/           # Zustand auth store
│   │   ├── styles/          # globals.css (Tailwind layers)
│   │   ├── types/           # Shared TS types
│   │   ├── utils/           # cn, formatDate, badge colors…
│   │   ├── App.tsx          # Router + QueryClient setup
│   │   └── main.tsx         # Entry point
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── .env.example
│
├── docker-compose.yml
├── API_DOCUMENTATION.md
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- npm or yarn

---

### 1 — Clone and install

```bash
git clone https://github.com/your-org/smart-leads-dashboard.git
cd smart-leads-dashboard
```

**Backend**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your values
```

**Frontend**
```bash
cd ../frontend
npm install
cp .env.example .env
# Edit VITE_API_URL if backend runs on a different port
```

---

### 2 — Configure environment

**`backend/.env`**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-leads
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
BCRYPT_SALT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:5000/api
```

---

### 3 — Run in development

**Backend** (terminal 1)
```bash
cd backend
npm run dev
# Server starts at http://localhost:5000
```

**Frontend** (terminal 2)
```bash
cd frontend
npm run dev
# App starts at http://localhost:3000
```

---

## Running with Docker

Make sure Docker and Docker Compose are installed, then:

```bash
# From the project root
cp .env.example .env
# Optionally edit .env

docker compose up --build
```

| Service  | URL                        |
|----------|---------------------------|
| Frontend | http://localhost           |
| Backend  | http://localhost:5000      |
| MongoDB  | mongodb://localhost:27017  |

To stop:
```bash
docker compose down
# Remove volumes too:
docker compose down -v
```

---

## API Overview

Full documentation: **`API_DOCUMENTATION.md`**

| Method | Endpoint          | Auth | Description               |
|--------|-------------------|------|---------------------------|
| POST   | /auth/register    | ✗    | Register new user         |
| POST   | /auth/login       | ✗    | Login and get JWT         |
| GET    | /auth/me          | ✓    | Get current user          |
| GET    | /leads            | ✓    | List leads (paginated)    |
| POST   | /leads            | ✓    | Create lead               |
| GET    | /leads/export     | ✓    | Download leads as CSV     |
| GET    | /leads/:id        | ✓    | Get single lead           |
| PUT    | /leads/:id        | ✓    | Update lead               |
| DELETE | /leads/:id        | ✓    | Delete lead               |
| GET    | /health           | ✗    | Health check              |

---

## Lead Schema

| Field      | Type     | Values / Constraints                        |
|------------|----------|---------------------------------------------|
| name       | string   | 2–100 chars, required                       |
| email      | string   | valid email, required                       |
| status     | enum     | `New` · `Contacted` · `Qualified` · `Lost`  |
| source     | enum     | `Website` · `Instagram` · `Referral`        |
| notes      | string   | ≤1000 chars, optional                       |
| createdBy  | ObjectId | ref: User                                   |
| createdAt  | Date     | auto                                        |
| updatedAt  | Date     | auto                                        |

---

## Role Permissions

| Action            | Admin | Sales |
|-------------------|:-----:|:-----:|
| View all leads    | ✅    | ✗     |
| View own leads    | ✅    | ✅    |
| Create lead       | ✅    | ✅    |
| Edit any lead     | ✅    | ✗     |
| Edit own lead     | ✅    | ✅    |
| Delete any lead   | ✅    | ✗     |
| Delete own lead   | ✅    | ✅    |
| Export all leads  | ✅    | ✗     |
| Export own leads  | ✅    | ✅    |

---

## Available Scripts

### Backend
| Script        | Description                       |
|---------------|-----------------------------------|
| `npm run dev` | Start with ts-node + nodemon      |
| `npm run build` | Compile TypeScript to `/dist`   |
| `npm start`   | Run compiled production build     |

### Frontend
| Script          | Description                     |
|-----------------|---------------------------------|
| `npm run dev`   | Start Vite dev server           |
| `npm run build` | Type-check + production build   |
| `npm run preview` | Preview production build      |
| `npm run lint`  | TypeScript type-check           |

---

## Security Highlights

- Passwords hashed with **bcrypt** (12 salt rounds)
- JWT tokens expire in **7 days** (configurable)
- **Helmet** sets secure HTTP headers
- **CORS** restricted to configured origin
- **Rate limiting** — 100 req / 15 min per IP
- Request body capped at **10 KB**
- MongoDB injection protected by Mongoose type coercion
- Sensitive fields (`password`) excluded from all responses via `select: false`

---

## License

MIT © 2025 Smart Leads Dashboard
