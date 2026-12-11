# 🐛 BugBase — Bug / Issue Tracker

A Jira-style **Bug Tracker & Issue Tracker** built with the **MERN stack** (MongoDB, Express, React/Next.js, Node.js). Teams can create projects, report and track issues across a drag-and-drop Kanban board, assign work to teammates, collaborate through comments and attachments, and filter/search/sort everything — all behind secure JWT authentication.

## ✨ Features

- **User Authentication** — register / login with JWT + bcrypt, protected routes
- **Dashboard** — issue counts by status & priority, recent issues, project shortcuts
- **Kanban Board** — drag-and-drop issues across **To Do → In Progress → Done** (dnd-kit)
- **Issue Management** — create, edit, delete, and assign issues with type (bug / feature / task), priority (low → critical), and status
- **Projects** — create projects, invite members by email, group issues under a project key (e.g. `WEB-001`)
- **Filter, Search & Sort** — filter by status, priority, type, project, or assignee; full-text search; multiple sort orders; pagination
- **Comments** — threaded collaboration on every issue
- **Attachments** — upload screenshots / PDFs (Multer, max 5 MB)
- **Role-Based Access** — `admin`, `developer`, `reporter`
- **Admin Tools** — manage user roles, delete users, browse the full audit log
- **Modern UI** — dark, Linear/Jira-inspired interface with Tailwind CSS

## 🧰 Tech Stack

| Layer     | Technologies |
|-----------|--------------|
| Frontend  | Next.js (App Router), React 19, Tailwind CSS v4, dnd-kit, Axios, lucide-react |
| Backend   | Node.js, Express.js, JWT, bcryptjs, Multer, express-validator, Helmet, rate limiting |
| Database  | MongoDB + Mongoose |
| Extras    | Audit logging, REST API docs-ready structure, `.env` config |

## 📁 Project Structure

```
bug tracker/
├── client/                 # Next.js frontend
│   └── src/
│       ├── app/            # Pages (dashboard, issues, board, projects, users, audit)
│       ├── api/            # Axios API layer
│       ├── components/     # Reusable UI components
│       ├── context/        # Auth + Toast providers
│       └── lib/            # Formatting & metadata helpers
└── server/                 # Express backend
    └── src/
        ├── config/         # DB, env, multer, swagger
        ├── controllers/    # Route handlers
        ├── middlewares/    # Auth, role, error handling
        ├── models/         # User, Bug, Project, Comment, Attachment, AuditLog
        ├── routes/         # REST endpoints
        └── validators/     # Input validation
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ and **npm**
- **MongoDB** — local instance or MongoDB Atlas

### 1. Backend setup

```bash
cd server
npm install

# Configure environment
cp .env.example .env
```

Edit `.env`:

```env
PORT=5001
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/bugbase
JWT_SECRET=<a-long-random-secret>
NODE_ENV=development
```

Start the API:

```bash
npm run dev     # or npm start
# Server running on http://localhost:5001
```

### 2. Frontend setup

```bash
cd client
npm install
npm run dev
# App running on http://localhost:3000
```

The client reads `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:5001/api`).

## 🔑 Demo Account

| Role   | Email             | Password   |
|--------|-------------------|------------|
| Admin  | `demo@bugbase.com` | `demo1234` |

You can also create accounts from the **Register** page.

## 📡 API Overview

Base URL: `http://localhost:5001/api`

| Method | Endpoint                     | Description                     | Access |
|--------|------------------------------|---------------------------------|--------|
| POST   | `/auth/register`             | Register a user                 | Public |
| POST   | `/auth/login`                | Login, get JWT                  | Public |
| GET    | `/auth/me`                   | Current user                    | Auth   |
| GET    | `/users`                     | List users                      | Auth   |
| GET    | `/users/dashboard/stats`     | Personal stats                  | Auth   |
| PUT    | `/users/:id/role`            | Update user role                | Admin  |
| DELETE | `/users/:id`                 | Delete user                     | Admin  |
| GET    | `/bugs`                      | List/filter/search/sort issues  | Auth   |
| POST   | `/bugs`                      | Create issue                    | Auth   |
| GET    | `/bugs/:id`                  | Get issue                       | Auth   |
| PUT    | `/bugs/:id`                  | Update issue                    | Auth   |
| DELETE | `/bugs/:id`                  | Delete issue                    | Admin/Dev |
| GET    | `/bugs/stats/summary`        | Status & priority stats         | Auth   |
| GET    | `/projects`                  | List projects                   | Auth   |
| POST   | `/projects`                  | Create project                  | Admin/Dev |
| GET    | `/projects/:id`              | Get project                     | Auth   |
| PUT    | `/projects/:id`              | Update project                  | Admin/Dev |
| DELETE | `/projects/:id`              | Delete project                  | Admin  |
| POST   | `/projects/:id/members`      | Invite member by email          | Admin/Dev |
| DELETE | `/projects/:id/members`      | Remove member                   | Admin/Dev |
| GET    | `/comments/:bugId`           | List issue comments             | Auth   |
| POST   | `/comments/:bugId`           | Add comment                     | Auth   |
| GET    | `/attachments/:bugId`        | List attachments                | Auth   |
| POST   | `/attachments/:bugId`        | Upload attachment (multipart)   | Auth   |
| GET    | `/audit-logs`                | Full audit trail                | Admin  |

## 🧪 Scripts

| Command | Description |
|---------|-------------|
| `cd server && npm run dev`   | Start backend with hot reload |
| `cd server && npm start`     | Start backend in production   |
| `cd client && npm run dev`   | Start frontend dev server     |
| `cd client && npm run build` | Production build              |
| `cd client && npm run lint`  | Lint frontend code            |

## 🔒 Security Notes

- Secrets live in `server/.env` and are **never committed** (see `server/.gitignore`).
- Passwords are hashed with `bcryptjs`.
- Routes are protected with JWT + role-based middleware.
- Helmet, CORS, and rate limiting are enabled on the API.
- Set a strong, random `JWT_SECRET` before deploying.

## 📸 Screenshots

> _Add screenshots of the Dashboard, Board, Issue detail, and Projects pages here._

## 📄 License

ISC
