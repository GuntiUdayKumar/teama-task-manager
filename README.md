# Team Task Manager (SaaS)

A production-ready full-stack task management platform built with React, Node.js, Express, and Sequelize.

## 🚀 Features
- **Role-Based Access Control**: Admins create projects/tasks; Members update assigned tasks.
- **Project Management**: Strategic initiative tracking with status and contributor assignment.
- **Task Kanban**: Status-driven task boards for efficient workflow management.
- **Performance Dashboard**: Real-time analytics and productivity metrics.
- **Modern UI**: Editorial-style clean design with smooth animations.
- **Security**: JWT Authentication and Bcrypt password hashing.

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, Recharts.
- **Backend**: Node.js, Express, Sequelize ORM.
- **Database**: SQLite (Local Dev), MySQL (Production/Railway).
- **Auth**: JSON Web Tokens (JWT).

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

## 🌐 Deployment (Railway)
1. Push code to GitHub.
2. Link repository to Railway.
3. Provision a **MySQL** database on Railway.
4. Set Environment Variables:
   - `JWT_SECRET`: Random string.
   - `DB_CONNECTION`: `mysql`.
   - `MYSQL_HOST`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_PORT`, `MYSQL_DATABASE`: From Railway MySQL instance.
5. Railway will automatically detect `npm run build` and `npm start`.

## 🛠️ API Documentation
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/signup` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Current user profile | JWT |
| GET | `/api/dashboard/stats`| Stats summary | JWT |
| GET | `/api/projects` | List projects | JWT |
| POST | `/api/projects` | Create project | Admin |
| GET | `/api/tasks` | List tasks | JWT |
| POST | `/api/tasks` | Create task | Admin/Owner |

## 🧪 Database Schema
- **User**: id, username, email, password, role.
- **Project**: id, name, description, status, ownerId.
- **Task**: id, title, description, status, priority, dueDate, projectId, assigneeId.
- **ProjectMember**: projectId, userId (Many-to-Many).
- **Comment**: id, content, taskId, userId.
