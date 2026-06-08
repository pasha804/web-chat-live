# Love Chat — Private Room Messenger

A real-time, private, room-based messaging app with an admin monitoring dashboard. Built with React, Vite, Node.js, Socket.io, and WebRTC.

## Features
- Private room-based chat with invite links
- Real-time messaging, image sharing, voice notes, emoji, secret messages
- Swipe-to-reply, typing indicators, nudge, heart reactions
- Admin monitoring dashboard (live rooms, users, chat, WebRTC streams)
- Ephemeral — no database, data lives in server RAM

## Project Structure
```
Love-chat-for-my-love/
├── backend/                      (Express + Socket.io — deploy on Railway)
│   └── server.js
├── frontend/                     (User chat app — deploy on Vercel)
│   └── src/
│       ├── api.js                (Production API calls)
│       ├── socket.js             (Socket.io client)
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── CreateRoom.jsx
│       │   ├── JoinRoom.jsx
│       │   └── ChatRoom.jsx
│       └── components/
│           └── HeartBackground.jsx
├── frontend-admin/               (Admin dashboard — deploy on Vercel)
│   └── src/
│       ├── api.js                (Production API calls)
│       ├── socket.js             (Socket.io client)
│       ├── pages/
│       │   ├── AdminLogin.jsx
│       │   ├── Dashboard.jsx
│       │   └── RoomDetails.jsx
│       └── components/
│           ├── RoomCard.jsx
│           ├── UserCard.jsx
│           └── VideoViewer.jsx
└── README.md
```

## How to Run Locally

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
→ http://localhost:4000

### 2. User Frontend
```bash
cd frontend
npm install
npm run dev
```
→ http://localhost:5173

### 3. Admin Dashboard
```bash
cd frontend-admin
npm install
npm run dev
```
→ http://localhost:5174

### Admin Login
- URL: http://localhost:5174
- Password: `admin123`

## Production Deployment

### Backend → Railway

1. Push the `backend/` folder to a new Railway project
2. Set environment variables in Railway:
   - `PORT=8080`
   - `CORS_ORIGINS=https://love-chat-user.vercel.app,https://love-chat-admin.vercel.app`
3. Railway auto-detects `npm start` and runs `node server.js`
4. Get your Railway URL: `https://your-app.up.railway.app`

### Frontend (User) → Vercel

1. Push the `frontend/` folder to a new Vercel project
2. In Vercel → Project Settings → Environment Variables:
   - `VITE_BACKEND_URL=https://your-app.up.railway.app`
3. Vercel auto-detects Vite and builds with `npm run build`
4. `vercel.json` handles SPA routing

### Frontend (Admin) → Vercel

1. Push the `frontend-admin/` folder to a new Vercel project
2. In Vercel → Project Settings → Environment Variables:
   - `VITE_BACKEND_URL=https://your-app.up.railway.app`
3. Same SPA routing via `vercel.json`

### Env Variables Reference

| Variable | Required | Where | Example |
|---|---|---|---|
| `VITE_BACKEND_URL` | ✅ | Both frontends (Vercel env) | `https://love-chat-api.up.railway.app` |
| `CORS_ORIGINS` | ✅ | Backend (Railway env) | `https://love-chat-user.vercel.app,https://love-chat-admin.vercel.app` |
| `PORT` | ❌ (default 4000) | Backend (Railway env) | `8080` |

## Key Architecture
- Socket.io for real-time messages, admin events, and WebRTC signaling
- WebRTC peer-to-peer for camera/mic streams (admin monitoring)
- All data ephemeral in server RAM — no database needed
- Messages cleared on page reload by design
