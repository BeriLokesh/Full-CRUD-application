const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Path to data file (server/data/notes.json)
const dataFilePath = path.join(__dirname, '..', 'data', 'notes.json');

// Helper function to read notes from notes.json
const readNotesFromFile = () => {
  try {
    if (!fs.existsSync(dataFilePath)) {
      fs.mkdirSync(path.dirname(dataFilePath), { recursive: true });
      fs.writeFileSync(dataFilePath, '[]', 'utf8');
      return [];
    }
    const fileContent = fs.readFileSync(dataFilePath, 'utf8');
    if (!fileContent.trim()) {
      return [];
    }
    return JSON.parse(fileContent);
  } catch (err) {
    console.error('Error reading notes.json:', err);
    throw new Error('Could not read notes from file storage');
  }
};

// Helper function to write notes to notes.json
const writeNotesToFile = (notes) => {
  try {
    fs.mkdirSync(path.dirname(dataFilePath), { recursive: true });
    fs.writeFileSync(dataFilePath, JSON.stringify(notes, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing to notes.json:', err);
    throw new Error('Could not persist notes to file storage');
  }
};

// Core Business Logic Controllers (Usable by Express & Built-in HTTP)
const controllers = {
  // CREATE: POST /api/notes
  createNote: (title, content) => {
    if (!title || typeof title !== 'string' || !title.trim()) {
      const err = new Error('Title is required');
      err.statusCode = 400;
      throw err;
    }

    const notes = readNotesFromFile();
    const newNote = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      title: title.trim(),
      content: content ? content.trim() : '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    notes.unshift(newNote); // Newest notes first
    writeNotesToFile(notes);
    return newNote;
  },

  // READ ALL: GET /api/notes
  getAllNotes: () => {
    return readNotesFromFile();
  },

  // READ ONE: GET /api/notes/:id
  getNoteById: (id) => {
    const notes = readNotesFromFile();
    const note = notes.find((n) => n.id === id);
    if (!note) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }
    return note;
  },

  // UPDATE: PUT /api/notes/:id
  updateNote: (id, title, content) => {
    if (!title || typeof title !== 'string' || !title.trim()) {
      const err = new Error('Title is required');
      err.statusCode = 400;
      throw err;
    }

    const notes = readNotesFromFile();
    const noteIndex = notes.findIndex((n) => n.id === id);
    if (noteIndex === -1) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }

    const existingNote = notes[noteIndex];
    const updatedNote = {
      ...existingNote,
      title: title.trim(),
      content: content !== undefined ? content.trim() : existingNote.content,
      updatedAt: new Date().toISOString()
    };

    notes[noteIndex] = updatedNote;
    writeNotesToFile(notes);
    return updatedNote;
  },

  // DELETE: DELETE /api/notes/:id
  deleteNote: (id) => {
    const notes = readNotesFromFile();
    const noteIndex = notes.findIndex((n) => n.id === id);
    if (noteIndex === -1) {
      const err = new Error('Note not found');
      err.statusCode = 404;
      throw err;
    }

    const [deletedNote] = notes.splice(noteIndex, 1);
    writeNotesToFile(notes);
    return deletedNote;
  }
};

// Express Router Setup
let router = null;
try {
  const express = require('express');
  router = express.Router();

  // 1. CREATE: POST /api/notes
  router.post('/', (req, res, next) => {
    try {
      const { title, content } = req.body;
      const note = controllers.createNote(title, content);
      return res.status(201).json(note);
    } catch (err) {
      next(err);
    }
  });

  // 2. READ ALL: GET /api/notes
  router.get('/', (req, res, next) => {
    try {
      const notes = controllers.getAllNotes();
      return res.status(200).json(notes);
    } catch (err) {
      next(err);
    }
  });

  // 3. READ ONE: GET /api/notes/:id
  router.get('/:id', (req, res, next) => {
    try {
      const note = controllers.getNoteById(req.params.id);
      return res.status(200).json(note);
    } catch (err) {
      next(err);
    }
  });

  // 4. UPDATE: PUT /api/notes/:id
  router.put('/:id', (req, res, next) => {
    try {
      const { title, content } = req.body;
      const updatedNote = controllers.updateNote(req.params.id, title, content);
      return res.status(200).json(updatedNote);
    } catch (err) {
      next(err);
    }
  });

  // 5. DELETE: DELETE /api/notes/:id
  router.delete('/:id', (req, res, next) => {
    try {
      const deletedNote = controllers.deleteNote(req.params.id);
      return res.status(200).json({
        message: 'Note deleted successfully',
        deletedNote
      });
    } catch (err) {
      next(err);
    }
  });
} catch (e) {
  // Express not installed yet in node_modules
}

module.exports = router || controllers;
module.exports.controllers = controllers;
module.exports.readNotesFromFile = readNotesFromFile;
module.exports.writeNotesToFile = writeNotesToFile;
