# ClosingDesk — Property Closing Workflow Dashboard

A full-stack SaaS-style web application for managing real estate closing workflows. Built with **React + TypeScript**, **FastAPI**, and **SQLite/PostgreSQL** to demonstrate production-grade software engineering practices.

---

## Features

- **Authentication & RBAC** — JWT-based login, three roles: Admin, Processor, Viewer
- **Transaction Management** — Full CRUD with auto-generated document checklists and milestones
- **Kanban-style Status Tracking** — Move transactions through: Pending → In Progress → Under Review → Approved → Closed
- **Document Checklist** — Per-transaction document tracker with status progression (pending → uploaded → verified → rejected)
- **Milestone Tracker** — Visual step-by-step closing milestone progress with completion tracking
- **Search & Filtering** — Full-text search across addresses, buyer/seller names, transaction numbers
- **Analytics Dashboard** — Portfolio value, pipeline health, overdue alerts, team overview
- **Activity Feed** — Immutable audit trail for every change
- **Responsive UI** — Mobile-friendly with a clean dark sidebar layout

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, TypeScript, Vite, Tailwind CSS |
| State     | TanStack Query (React Query)        |
| Routing   | React Router v6                     |
| Backend   | Python 3.11, FastAPI                |
| ORM       | SQLAlchemy 2.0                      |
| Database  | SQLite (dev) / PostgreSQL (prod)    |
| Auth      | JWT via python-jose + bcrypt        |
| Icons     | Lucide React                        |

---

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm

### 1. Clone & set up backend

```bash
cd backend
pip install -r requirements.txt
python seed.py          # creates DB + loads demo data
uvicorn main:app --reload
```

Backend runs at `http://localhost:8000`
API docs at `http://localhost:8000/api/docs`

### 2. Set up frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Demo Accounts

| Role      | Email                      | Password  |
|-----------|----------------------------|-----------|
| Admin     | admin@closingdash.com      | admin123  |
| Processor | sarah@closingdash.com      | pass123   |
| Processor | mike@closingdash.com       | pass123   |
| Viewer    | view@closingdash.com       | pass123   |

Demo credentials are shown on the login page for convenience.

---

## API Reference

Full interactive docs: `http://localhost:8000/api/docs`

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Get JWT token |
| POST | `/api/auth/register` | Create account |
| GET | `/api/transactions` | List with search/filter |
| POST | `/api/transactions` | Create transaction |
| PATCH | `/api/transactions/{id}` | Update status/notes |
| GET | `/api/transactions/{id}/documents` | List documents |
| PATCH | `/api/transactions/{id}/documents/{docId}` | Update doc status |
| GET | `/api/transactions/{id}/milestones` | List milestones |
| PATCH | `/api/transactions/{id}/milestones/{msId}` | Update milestone |
| GET | `/api/analytics` | Portfolio analytics |

---

## Project Structure

```
├── backend/
│   ├── main.py            # FastAPI app + CORS + router registration
│   ├── database.py        # SQLAlchemy engine + session
│   ├── models.py          # ORM models (User, Transaction, Property, ...)
│   ├── schemas.py         # Pydantic request/response schemas
│   ├── auth.py            # JWT creation + dependency injection
│   ├── seed.py            # Demo data loader
│   └── routers/
│       ├── auth.py        # Login, register, /me
│       ├── transactions.py # CRUD + search + activity log
│       ├── documents.py   # Document checklist CRUD
│       ├── milestones.py  # Milestone tracker CRUD
│       ├── users.py       # User management (admin)
│       └── analytics.py   # Portfolio stats
│
└── frontend/
    └── src/
        ├── api/           # Axios API clients (auth, transactions, analytics)
        ├── components/    # Reusable UI (Layout, Sidebar, Cards, Checklist...)
        ├── hooks/         # useAuth context
        ├── pages/         # Login, Dashboard, Transactions, Detail, Admin
        ├── types/         # TypeScript interfaces
        └── utils/         # Formatters, status color maps
```

---

## Data Model

```
User ──────────────┐
  id, email, role  │ assigned_to
                   ▼
Property ◄──── Transaction ──────► Document
  address            transaction_number    name, status
  purchase_price     status                required
                     buyer/seller          document_type
                     closing_date
                          │
                          ├──► Milestone
                          │      title, status, order
                          │
                          ├──► ActivityLog
                          │      action, user, details
                          │
                          └──► RiskFlag
                                 severity, resolved
```

---

## Role Permissions

| Action | Admin | Processor | Viewer |
|--------|-------|-----------|--------|
| View transactions | ✓ | ✓ | ✓ |
| Create transaction | ✓ | ✓ | ✗ |
| Update transaction | ✓ | ✓ | ✗ |
| Delete transaction | ✓ | ✗ | ✗ |
| Update documents | ✓ | ✓ | ✗ |
| Update milestones | ✓ | ✓ | ✗ |
| View analytics | ✓ | ✓ | ✗ |
| Manage users | ✓ | ✗ | ✗ |

---

## Docker (optional)

```bash
docker-compose up --build
```

---

## Future Improvements

- [ ] PostgreSQL + Alembic migrations for production
- [ ] File upload for actual documents (S3/MinIO)
- [ ] Real-time notifications via WebSockets
- [ ] AI-generated transaction summaries (Claude API)
- [ ] Risk scoring engine for anomaly detection
- [ ] Email notifications for overdue transactions
- [ ] Integration test suite (pytest + httpx)
- [ ] Kubernetes deployment manifests
- [ ] Elasticsearch for advanced search
