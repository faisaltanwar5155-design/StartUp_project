# ManufConnect 🏭

A full-stack B2B manufacturing marketplace connecting **customers** with **manufacturers** in India.

---

## 📌 Prerequisites

Before running the project, ensure you have the following installed on your system:

- **Git** (latest version)
- **Python** (version `3.10` or higher)
- **Node.js** (version `18` or higher) & **npm** (version `9` or higher)

---

## 📁 Repository Structure

```text
Startupproject/
├── backend/          # Django REST API & Channels (WebSockets)
│   ├── apps/         # Core apps (users, posts, connections, reviews, messaging, notifications)
│   ├── manufconnect/ # Project settings, urls, wsgi/asgi configs
│   ├── manage.py     # Django CLI management script
│   ├── requirements.txt # Backend dependencies
│   └── .env.example  # Backend environment variables template
├── frontend/         # React + Vite frontend SPA
│   ├── src/          # React components, pages, context, and assets
│   ├── package.json  # Frontend package dependencies & scripts
│   ├── vite.config.js # Vite configuration with proxy rules
│   └── .env.example  # Frontend environment variables template
├── .gitignore        # Specifies files ignored by Git (venv, node_modules, secrets, DB)
├── requirements.txt  # Root requirements reference
└── README.md         # Documentation & setup guide
```

---

## 🚀 Step-by-Step Setup Guide

### 1️⃣ Clone the Repository

```bash
git clone <REPOSITORY_URL>
cd Startupproject
```

---

### 2️⃣ Backend Setup (Django REST + Channels)

Open a terminal in the root project folder:

```bash
# Navigate to the backend directory
cd backend

# Create a Python virtual environment
python -m venv venv

# Activate the virtual environment:
# On macOS / Linux:
source venv/bin/activate

# On Windows (Command Prompt):
venv\Scripts\activate.bat

# On Windows (PowerShell):
venv\Scripts\Activate.ps1

# Install required Python dependencies
pip install -r requirements.txt

# Create your local .env file from the template
# On macOS / Linux:
cp .env.example .env
# On Windows:
copy .env.example .env

# Apply database migrations
python manage.py makemigrations
python manage.py migrate

# Create a superuser / admin account (Optional)
python manage.py createsuperuser

# Start the Django development server
python manage.py runserver
```

> **Backend API Base**: `http://localhost:8000/api/v1/`  
> **WebSocket URL**: `ws://localhost:8000/ws/chat/<conv_id>/`

---

### 3️⃣ Frontend Setup (React + Vite)

Open a **new terminal window** in the root project folder:

```bash
# Navigate to the frontend directory
cd frontend

# Install Node modules
npm install

# Start the Vite development server
npm run dev
```

> **Frontend Application URL**: `http://localhost:5173/`

---

## 🔌 API Endpoints Summary

| Module        | Base URL                     | Description |
|---------------|------------------------------|-------------|
| **Auth**          | `/api/v1/auth/`              | User registration, login (JWT), token refresh |
| **Users**         | `/api/v1/users/`             | User profiles (Manufacturer / Customer) |
| **Posts**         | `/api/v1/posts/`             | Marketplace feed (Requirements & Products) |
| **Connections**   | `/api/v1/connections/`       | B2B Connection requests |
| **Reviews**       | `/api/v1/reviews/`           | Ratings & feedback for manufacturers |
| **Messaging**     | `/api/v1/messages/`          | REST API for message history |
| **Notifications** | `/api/v1/notifications/`     | User in-app notifications |
| **WebSocket Chat**| `ws://localhost:8000/ws/chat/<conv_id>/` | Real-time WebSocket messaging |

---

## 🏗️ Backend Apps Architecture

- `users`: Authentication (JWT), `ManufacturerProfile`, `CustomerProfile`
- `posts`: Feed posts (Requirements by Customers, Products by Manufacturers), multi-photo uploads
- `connections`: Connection requests (`pending`, `accepted`, `rejected`)
- `reviews`: Ratings & feedback (automatically updates `avg_rating`)
- `messaging`: REST + WebSocket real-time chat using Channels
- `notifications`: 6-type in-app notification engine

---

## 🎨 Frontend Architecture

- **Vite Proxy**: Frontend automatically proxies `/api` and `/ws` requests to `http://localhost:8000` during development.
- **Lucide Icons & Tailwind/Custom Styling**: Premium responsive UI.
- **State & Routing**: React Router DOM v6, Axios interceptors for JWT auth token management.

---

## 🛠️ How to Push Changes to GitHub (For Collaborators)

When you or your team member make changes to the project:

```bash
# 1. Check updated/changed files
git status

# 2. Stage your changes
git add .

# 3. Commit your changes
git commit -m "Feat: Describe your feature or fix here"

# 4. Pull latest changes to avoid conflicts (if working simultaneously)
git pull origin main --rebase

# 5. Push to GitHub
git push origin main
```

---

## ❓ Troubleshooting & FAQs

### 1. PowerShell Script Execution Error (Windows)
If you get a script execution policy error while activating `venv`:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 2. Module Not Found Errors (Backend)
Ensure your virtual environment is active (`(venv)` shown in prompt) before running `python manage.py runserver` or `pip install`.

### 3. Port Already in Use
- If port `8000` is busy: `python manage.py runserver 8080`
- If port `5173` is busy: Vite will automatically prompt or select `5174`.

### 4. Database Reset
If you need to reset your SQLite database during development:
```bash
# Inside backend/
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

---

## 📄 License
This project is proprietary and for internal development.
