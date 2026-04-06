# Finance Dashboard — Backend API

A role-based financial records management system built with **Node.js (ES Modules)**, **Express**, and **MongoDB (Mongoose)**. Follows a **Controller → Service → Repository (CSR)** architecture.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js (≥18) with `"type": "module"` |
| Framework | Express 4 |
| Database | MongoDB via Mongoose 8 |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator |
| Env | dotenv |

---

## Project Structure

```
src/
├── config/
│   ├── db.js            # MongoDB connection
│   └── seed.js          # Demo data seeder
├── models/
│   ├── User.js          # User schema (roles, status, hashed password)
│   └── FinancialRecord.js  # Record schema (soft-delete, indexes)
├── repositories/
│   ├── userRepository.js        # All User DB queries
│   └── financialRepository.js   # All Record DB queries + aggregations
├── services/
│   ├── authService.js       # Login / register / token logic
│   ├── userService.js       # User management business rules
│   ├── financialService.js  # Record CRUD + ownership enforcement
│   └── dashboardService.js  # Aggregation assembly for the dashboard
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── financialController.js
│   └── dashboardController.js
├── middlewares/
│   ├── auth.js          # JWT verification + user loading
│   ├── rbac.js          # Role-based access control (restrictTo, requiresAtLeast)
│   ├── validators.js    # express-validator chains for each route
│   └── errorHandler.js  # Global error handler
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── financialRoutes.js
│   └── dashboardRoutes.js
├── utils/
│   ├── AppError.js      # Operational error class
│   └── response.js      # Standardised sendSuccess / sendError helpers
└── app.js               # Entry point
```

---

## Architecture: CSR Pattern

```
Request → Router → Middleware(s) → Controller → Service → Repository → MongoDB
                                       ↓
                                  Response ←──────────────────────────────┘
```

| Layer | Responsibility |
|---|---|
| **Controller** | Parse HTTP input, call service, format HTTP response |
| **Service** | Enforce business rules, ownership checks, orchestration |
| **Repository** | Pure DB access — queries, aggregations, no business logic |

This separation makes each layer independently testable and keeps concerns clean.

---

## Getting Started

### 1. Clone and install

```bash
git clone <https://github.com/Good-Slime/finance-dashboard>
cd finance-dashboard
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 3. Seed demo data (optional)

```bash
npm run seed
```

This creates three demo users and 10 sample financial records:

| Email | Password | Role |
|---|---|---|
| admin@finance.com | Admin@123 | admin |
| analyst@finance.com | Analyst@123 | analyst |
| viewer@finance.com | Viewer@123 | viewer |

### 4. Start the server

```bash
npm run dev   # development (nodemon)
npm start     # production
```

Server runs on `http://localhost:5000`.

---

## API Reference

All protected routes require the header:
```
Authorization: Bearer <token>
```

All responses follow the shape:
```json
{
  "status": "success | error | fail",
  "message": "...",
  "data": { ... },
  "meta": { "page": 1, "limit": 10, "total": 42, "pages": 5 }
}
```

---

### Auth `/api/auth`

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register (always creates a viewer) |
| POST | `/login` | Public | Login and receive JWT |
| GET | `/me` | Any authenticated | Get own profile |

**POST /api/auth/register**
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret123" }
```

**POST /api/auth/login**
```json
{ "email": "jane@example.com", "password": "secret123" }
```

---

### Users `/api/users` — Admin only

| Method | Path | Description |
|---|---|---|
| GET | `/` | List users (filter by role, status, search) |
| POST | `/` | Create user with explicit role |
| GET | `/:id` | Get user by ID |
| PATCH | `/:id` | Update name, email, role, status |
| DELETE | `/:id` | Permanently delete user |
| PATCH | `/:id/status` | Activate / deactivate account |

**Query params for GET /**
```
?page=1&limit=10&role=analyst&status=active&search=jane
```

---

### Financial Records `/api/records`

| Method | Path | Roles | Description |
|---|---|---|---|
| GET | `/` | viewer, analyst, admin | List records with filters |
| POST | `/` | analyst, admin | Create a record |
| GET | `/:id` | viewer, analyst, admin | Get record by ID |
| PATCH | `/:id` | analyst (own), admin (all) | Update a record |
| DELETE | `/:id` | analyst (own), admin (all) | Soft-delete a record |

**POST /api/records body**
```json
{
  "amount": 1500.00,
  "type": "income",
  "category": "Salary",
  "date": "2024-03-01",
  "notes": "March salary"
}
```

**GET / query params**
```
?page=1&limit=10&type=expense&category=Rent&startDate=2024-01-01&endDate=2024-03-31&sortBy=amount&order=desc
```

Valid **types**: `income`, `expense`

Valid **categories**: `Salary`, `Freelance`, `Investment`, `Rent`, `Utilities`, `Food`, `Travel`, `Healthcare`, `Education`, `Entertainment`, `Other`

---

### Dashboard `/api/dashboard` — viewer and above

| Method | Path | Min Role | Description |
|---|---|---|---|
| GET | `/` | viewer | Full snapshot (summary + categories + monthly + recent) |
| GET | `/summary` | viewer | Total income, expense, net balance |
| GET | `/categories` | viewer | Per-category income/expense breakdown |
| GET | `/trends/monthly?months=6` | analyst | Monthly trend data |
| GET | `/trends/weekly?weeks=8` | analyst | Weekly trend data |
| GET | `/recent?limit=5` | viewer | Most recent activity |

**Sample `/summary` response**
```json
{
  "status": "success",
  "data": {
    "summary": {
      "income": 13300,
      "expense": 3650,
      "netBalance": 9650,
      "incomeCount": 5,
      "expenseCount": 5
    }
  }
}
```

**Sample `/categories` response**
```json
{
  "data": {
    "categories": [
      {
        "category": "Salary",
        "income": 10000,
        "expense": 0,
        "netBalance": 10000,
        "totalAmount": 10000
      }
    ]
  }
}
```

---

## Role-Based Access Control

```
Role        Permissions
─────────────────────────────────────────────────────
viewer      View records, view dashboard (basic)
analyst     All viewer permissions + create/update/delete own records + trend analytics
admin       Full access — manage users, manage all records, all analytics
```

RBAC is enforced via two middleware helpers in `src/middlewares/rbac.js`:

- `restrictTo('admin', 'analyst')` — strict role allowlist
- `requiresAtLeast('analyst')` — hierarchical minimum role check (`viewer < analyst < admin`)

---

## Access Control Matrix

| Action | Viewer | Analyst | Admin |
|---|:---:|:---:|:---:|
| View financial records | ✅ | ✅ | ✅ |
| View dashboard summary | ✅ | ✅ | ✅ |
| View recent activity | ✅ | ✅ | ✅ |
| View monthly/weekly trends | ❌ | ✅ | ✅ |
| Create financial records | ❌ | ✅ | ✅ |
| Update own financial records | ❌ | ✅ | ✅ |
| Update any financial record | ❌ | ❌ | ✅ |
| Delete own financial records | ❌ | ✅ | ✅ |
| Delete any financial record | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

---

## Key Design Decisions

### Soft Delete
Records are never physically removed. `isDeleted: true` and `deletedAt` are set instead. A Mongoose pre-query hook automatically excludes soft-deleted records from all finds.

### Password Security
Passwords are hashed with bcrypt (cost factor 12) via a `pre('save')` hook. The `password` field uses `select: false` so it is never accidentally returned in queries.

### Ownership Enforcement
Analysts can only modify their own records. This check lives in `financialService.js` (service layer) rather than the route — it's a business rule, not an HTTP concern.

### Aggregation in Repository
All MongoDB `$aggregate` pipelines live in `financialRepository.js`. The `dashboardService.js` reshapes the raw pipeline output into clean, dashboard-ready structures without knowing about MongoDB internals.

### Error Handling
- `AppError` wraps operational errors with a status code and `isOperational: true` flag.
- The global error handler distinguishes operational from unexpected errors, sending safe messages to clients in production while logging full details server-side.
- Mongoose CastError, ValidationError, and duplicate key errors are transformed to user-friendly messages.

### Token-based Auth
JWTs are stateless and verified on every protected request. The user document is re-fetched from the DB on each request so that account deactivation takes immediate effect without requiring token revocation.

---

## Tradeoffs & Assumptions

| Decision | Rationale |
|---|---|
| Soft delete over hard delete | Preserves audit trail; common in financial systems |
| JWT over sessions | Stateless; suitable for a dashboard API consumed by a SPA |
| Public register always creates viewer | Prevents privilege escalation via open registration |
| No pagination on dashboard endpoints | Aggregation results are naturally bounded |
| In-process validation (express-validator) | Keeps validation close to routes; Mongoose schema acts as a second layer |
| Analyst can edit own records but not others' | Balances flexibility with data integrity; admin is the authoritative override |
