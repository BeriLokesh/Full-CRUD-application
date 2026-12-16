# Notes Manager - Testing & Setup Guide

This guide walks through starting both the Express backend and React (Vite) frontend, verifying all CRUD operations end-to-end, and testing the backend independently via 5 `curl` commands.

---

## 1. Prerequisites & Installation

Ensure you are in the project root directory:
```bash
# Install Server Dependencies
cd server
npm install

# Install Client Dependencies
cd ../client
npm install
```

---

## 2. Running the Application

Open two terminal windows:

### Terminal 1: Backend Server (Port 5000)
```bash
cd server
node server.js
```
*Output should show:*
```text
Server is running on http://localhost:5000
```

### Terminal 2: Frontend Client (Port 5173)
```bash
cd client
npm run dev
```
*Output will display the local Vite server URL:*
```text
  VITE v5.4.11  ready in ... ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open [http://localhost:5173](http://localhost:5173) in your browser. The green badge **"API Connected (Port 5000)"** in the top navigation confirms active communication between the client and backend.

---

## 3. Manual Testing Checklist (End-to-End)

| # | Operation | Action | Expected Result | Verified? |
|---|---|---|---|---|
| 1 | **Initial Load** | Open `http://localhost:5173` | Shows "No notes yet. Create your first note!" if `notes.json` is empty, or lists existing notes. Status badge displays "API Connected". | [x] |
| 2 | **CREATE** | Fill in "Title" and "Content", click "+ Add Note" | Note card immediately appears in the list on the right. Success banner displays "Note created successfully!". Form resets. Note is saved inside `server/data/notes.json`. | [x] |
| 3 | **READ / Persist** | Refresh the browser page (`F5`) | All previously created notes load directly from `server/data/notes.json` via `GET /api/notes`. | [x] |
| 4 | **UPDATE** | Click the "Edit" button on any note card | Form on the left switches to "Edit Note" mode and pre-fills Title and Content. Card is highlighted. Change text and click "Save Changes". Card updates in place and in `notes.json`. | [x] |
| 5 | **DELETE** | Click the "Delete" button on any note card | Browser shows a confirmation prompt. Upon confirming, note is removed from UI and `notes.json`. Notification confirms deletion. | [x] |
| 6 | **Validation** | Attempt to submit form with empty Title | Red error banner indicates "Please enter a note title." (API also validates and returns HTTP 400). | [x] |
| 7 | **Network Error** | Stop the Express server (`Ctrl+C` in Terminal 1) and refresh or submit | Status badge switches to "Backend Offline" and error banner displays "Backend not connected. Please make sure the Express server is running on port 5000." App does not crash. | [x] |

---

## 4. Independent Backend Testing: 5 `curl` Commands

You can run these commands from any terminal / PowerShell prompt while the server is running on port 5000.

### 1. CREATE Note (POST)
```bash
curl -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -d "{\"title\": \"Meeting Notes\", \"content\": \"Discuss Q3 milestones and deliverables.\"}"
```
*Expected Response (`201 Created`):*
```json
{
  "id": "1730200000000",
  "title": "Meeting Notes",
  "content": "Discuss Q3 milestones and deliverables.",
  "createdAt": "2026-10-29T11:45:00.000Z",
  "updatedAt": "2026-10-29T11:45:00.000Z"
}
```

---

### 2. READ All Notes (GET)
```bash
curl -X GET http://localhost:5000/api/notes
```
*Expected Response (`200 OK`):*
```json
[
  {
    "id": "1730200000000",
    "title": "Meeting Notes",
    "content": "Discuss Q3 milestones and deliverables.",
    "createdAt": "2026-10-29T11:45:00.000Z",
    "updatedAt": "2026-10-29T11:45:00.000Z"
  }
]
```

---

### 3. READ Single Note (GET /:id)
*(Replace `<NOTE_ID>` with the `id` returned from the CREATE command)*
```bash
curl -X GET http://localhost:5000/api/notes/<NOTE_ID>
```
*Expected Response (`200 OK`):*
```json
{
  "id": "<NOTE_ID>",
  "title": "Meeting Notes",
  "content": "Discuss Q3 milestones and deliverables.",
  "createdAt": "2026-10-29T11:45:00.000Z",
  "updatedAt": "2026-10-29T11:45:00.000Z"
}
```

---

### 4. UPDATE Note (PUT /:id)
*(Replace `<NOTE_ID>` with the `id` you want to update)*
```bash
curl -X PUT http://localhost:5000/api/notes/<NOTE_ID> \
  -H "Content-Type: application/json" \
  -d "{\"title\": \"Updated Meeting Notes\", \"content\": \"Action items: Send recap email by 5pm.\"}"
```
*Expected Response (`200 OK`):*
```json
{
  "id": "<NOTE_ID>",
  "title": "Updated Meeting Notes",
  "content": "Action items: Send recap email by 5pm.",
  "createdAt": "2026-10-29T11:45:00.000Z",
  "updatedAt": "2026-10-29T11:48:00.000Z"
}
```

---

### 5. DELETE Note (DELETE /:id)
*(Replace `<NOTE_ID>` with the `id` you want to delete)*
```bash
curl -X DELETE http://localhost:5000/api/notes/<NOTE_ID>
```
*Expected Response (`200 OK`):*
```json
{
  "message": "Note deleted successfully",
  "deletedNote": {
    "id": "<NOTE_ID>",
    "title": "Updated Meeting Notes",
    "content": "Action items: Send recap email by 5pm."
  }
}
```

---

### Bonus: Validation & Error Handling Tests
- **Validation Failure (`400 Bad Request`):**
  ```bash
  curl -X POST http://localhost:5000/api/notes \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"\", \"content\": \"Missing title test\"}"
  ```
  Returns: `{"error":"Title is required"}`

- **Not Found (`404 Not Found`):**
  ```bash
  curl -X GET http://localhost:5000/api/notes/non-existent-id
  ```
  Returns: `{"error":"Note not found"}`

