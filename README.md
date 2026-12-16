# 📝 Notes Manager — Full-Stack CRUD Web Application

A full-stack, responsive Notes Manager application built with **React (Vite) + Tailwind CSS** on the frontend, and **Node.js + Express** on the backend, persisting data using a lightweight local JSON store (`server/data/notes.json`).

---

## 📁 Project Architecture

```text
/
├── client/                     # Frontend React + Vite application (Port 5173)
│   ├── src/
│   │   ├── api/
│   │   │   └── notesApi.js     # Axios API service configured for http://localhost:5000/api
│   │   ├── components/
│   │   │   ├── NoteForm.jsx    # Handles CREATE and UPDATE with title/content validation
│   │   │   └── NoteList.jsx    # Responsive card list with Edit and Delete confirmation
│   │   ├── App.jsx             # Top-level state (notes, editingNote, loading, error, network status)
│   │   ├── index.css           # Tailwind base, components, and utilities
│   │   └── main.jsx            # Application entry point
│   ├── index.html              # HTML shell
│   ├── package.json            # React, Vite, Axios, Tailwind dependencies
│   ├── tailwind.config.js      # Tailwind configuration
│   ├── postcss.config.js       # PostCSS configuration
│   └── vite.config.js          # Vite config on port 5173
│
├── server/                     # Backend Express REST API (Port 5000)
│   ├── data/
│   │   └── notes.json          # File storage for notes (initial [])
│   ├── middleware/
│   │   └── errorHandler.js     # Centralized error handler (400, 404, 500)
│   ├── routes/
│   │   └── notes.js            # 5 CRUD endpoints (POST, GET, GET /:id, PUT, DELETE)
│   ├── .env                    # Environment variables (PORT=5000)
│   ├── package.json            # express, cors, dotenv
│   └── server.js               # Express app, CORS configuration, request logger
│
├── TESTING.md                  # Comprehensive verification guide and 5 curl commands
└── README.md                   # Project documentation
```

---

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd server
npm install
node server.js
```
The server will start on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The frontend will launch on `http://localhost:5173`.

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description | Request Body | Status Codes |
|---|---|---|---|---|
| **POST** | `/api/notes` | Create a new note | `{ "title": "...", "content": "..." }` | `201 Created`, `400 Bad Request` |
| **GET** | `/api/notes` | Read all notes | *None* | `200 OK`, `500 Internal Error` |
| **GET** | `/api/notes/:id` | Read a single note by ID | *None* | `200 OK`, `404 Not Found` |
| **PUT** | `/api/notes/:id` | Update note by ID | `{ "title": "...", "content": "..." }` | `200 OK`, `400 Bad Request`, `404 Not Found` |
| **DELETE** | `/api/notes/:id` | Delete note by ID | *None* | `200 OK`, `404 Not Found` |

---

## ✨ Key Features
- **Full End-to-End CRUD**: Every operation persists directly to `server/data/notes.json`. No mock data.
- **Dual-Mode Form**: `NoteForm` automatically toggles between Create and Edit modes with seamless cancelation.
- **Robust Validation**: Rejects empty titles on both client and server with descriptive HTTP 400 responses.
- **Network Resilience**: Detects if the backend server is offline and displays user-friendly connection warnings.
- **Modern Responsive UI**: Styled with Tailwind CSS, featuring subtle animations, loading states, badges, and responsive grid layouts.
- **Safe Deletion**: Integrated `window.confirm` modal prevents accidental deletions.

