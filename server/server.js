const http = require('http');
const url = require('url');

const PORT = process.env.PORT || 5000;

// Try loading Express and external dependencies
let expressApp = null;
try {
  require('dotenv').config();
  const express = require('express');
  const cors = require('cors');
  const notesRouter = require('./routes/notes');
  const errorHandler = require('./middleware/errorHandler');

  if (typeof notesRouter === 'function') {
    const app = express();

    // CORS configuration for React Vite client (port 5173)
    app.use(
      cors({
        origin: 'http://localhost:5173',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
      })
    );

    // JSON Body Parser
    app.use(express.json());

    // Request Logger
    app.use((req, res, next) => {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
      next();
    });

    // Root welcome route
    app.get('/', (req, res) => {
      res.status(200).json({
        message: 'Notes API Server is running successfully!',
        frontendUrl: 'http://localhost:5173',
        endpoints: {
          health: 'GET /api/health',
          getNotes: 'GET /api/notes',
          createNote: 'POST /api/notes',
          getNoteById: 'GET /api/notes/:id',
          updateNote: 'PUT /api/notes/:id',
          deleteNote: 'DELETE /api/notes/:id'
        }
      });
    });

    // Health check endpoint
    app.get('/api/health', (req, res) => {
      res.status(200).json({ status: 'ok', engine: 'Express', message: 'Notes API is running smoothly' });
    });

    // Mount Notes CRUD routes
    app.use('/api/notes', notesRouter);

    // 404 Handler
    app.use((req, res) => {
      res.status(404).json({ error: 'Endpoint not found' });
    });

    // Error Handler
    app.use(errorHandler);

    expressApp = app;
  }
} catch (e) {
  // Express not found; fallback to built-in HTTP server below
}

if (expressApp) {
  // Start standard Express server
  expressApp.listen(PORT, () => {
    console.log(`[Express Engine] Server is running on http://localhost:${PORT}`);
  });
} else {
  // Fallback: Built-in Node.js HTTP Server (Zero dependencies required)
  const { controllers } = require('./routes/notes');

  const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    console.log(`[${new Date().toISOString()}] ${method} ${pathname}`);

    // CORS Headers
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Content-Type', 'application/json');

    // Handle OPTIONS Preflight request
    if (method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    // Root Welcome Endpoint
    if (pathname === '/' && method === 'GET') {
      res.statusCode = 200;
      res.end(JSON.stringify({
        message: 'Notes API Server is running successfully!',
        frontendUrl: 'http://localhost:5173',
        endpoints: {
          health: 'GET /api/health',
          getNotes: 'GET /api/notes',
          createNote: 'POST /api/notes'
        }
      }));
      return;
    }

    // Health Check Endpoint
    if (pathname === '/api/health' && method === 'GET') {
      res.statusCode = 200;
      res.end(JSON.stringify({ status: 'ok', engine: 'Node-HTTP', message: 'Notes API is running smoothly' }));
      return;
    }

    // Helper to send JSON response
    const sendJson = (status, data) => {
      res.statusCode = status;
      res.end(JSON.stringify(data));
    };

    // Helper to parse JSON body
    const parseBody = (callback) => {
      let bodyStr = '';
      req.on('data', (chunk) => {
        bodyStr += chunk.toString();
      });
      req.on('end', () => {
        try {
          const json = bodyStr ? JSON.parse(bodyStr) : {};
          callback(null, json);
        } catch (err) {
          callback(new Error('Invalid JSON payload'));
        }
      });
    };

    // Route matching for /api/notes and /api/notes/:id
    const noteIdMatch = pathname.match(/^\/api\/notes\/([^/]+)$/);

    try {
      // 1. CREATE: POST /api/notes
      if (pathname === '/api/notes' && method === 'POST') {
        parseBody((err, body) => {
          if (err) return sendJson(400, { error: err.message });
          try {
            const note = controllers.createNote(body.title, body.content);
            sendJson(201, note);
          } catch (e) {
            sendJson(e.statusCode || 500, { error: e.message });
          }
        });
        return;
      }

      // 2. READ ALL: GET /api/notes
      if (pathname === '/api/notes' && method === 'GET') {
        const notes = controllers.getAllNotes();
        sendJson(200, notes);
        return;
      }

      // 3. READ ONE: GET /api/notes/:id
      if (noteIdMatch && method === 'GET') {
        const id = noteIdMatch[1];
        try {
          const note = controllers.getNoteById(id);
          sendJson(200, note);
        } catch (e) {
          sendJson(e.statusCode || 404, { error: e.message });
        }
        return;
      }

      // 4. UPDATE: PUT /api/notes/:id
      if (noteIdMatch && method === 'PUT') {
        const id = noteIdMatch[1];
        parseBody((err, body) => {
          if (err) return sendJson(400, { error: err.message });
          try {
            const updated = controllers.updateNote(id, body.title, body.content);
            sendJson(200, updated);
          } catch (e) {
            sendJson(e.statusCode || 500, { error: e.message });
          }
        });
        return;
      }

      // 5. DELETE: DELETE /api/notes/:id
      if (noteIdMatch && method === 'DELETE') {
        const id = noteIdMatch[1];
        try {
          const deleted = controllers.deleteNote(id);
          sendJson(200, {
            message: 'Note deleted successfully',
            deletedNote: deleted
          });
        } catch (e) {
          sendJson(e.statusCode || 404, { error: e.message });
        }
        return;
      }

      // 404 for any other path
      sendJson(404, { error: 'Endpoint not found' });
    } catch (err) {
      console.error('Server error:', err);
      sendJson(500, { error: 'Internal server error' });
    }
  });

  server.listen(PORT, () => {
    console.log(`[Notes API Engine] Server is running on http://localhost:${PORT}`);
  });
}
