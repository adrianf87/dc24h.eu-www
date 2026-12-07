# DC24H.EU Direct Connect — Web Platform

Bilingual (US English / Polish) web portal and production backend server for **DC24H.EU Direct Connect**.

## Structure

- `frontend/` — React + TypeScript + Vite SPA (Home, Project, Forum, Download, Contact, US English default + Polish language switcher with country flags)
- `backend/` — Node.js + TypeScript + Express 5 + MariaDB production server (serves `../frontend/dist` + REST API under `/api`, Helmet, HTTP compression, PM2 & systemd ready)

## Quick Start

### Frontend (development)
```bash
cd frontend
npm install
npm run dev
```

### Backend (production)
1. Copy `backend/.env.example` to `backend/.env` and configure MariaDB credentials.
2. Build and run:
```bash
cd backend
npm install
npm run lint
npm run build
npm start
```

Or run the production deployment script:
```bash
sudo /var/www/html/dc24h.eu/backend/deploy.sh
```
