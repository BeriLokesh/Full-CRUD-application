import React, { useState, useEffect, useCallback } from 'react';
import NoteForm from './components/NoteForm';
import NoteList from './components/NoteList';
import {
  getNotes,
  createNote,
  updateNote,
  deleteNote
} from './api/notesApi';

function App() {
  // State management
  const [notes, setNotes] = useState([]);
  const [editingNote, setEditingNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking'); // 'connected' | 'disconnected' | 'checking'

  // Show a temporary banner notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  };

  // READ ALL: Fetch notes from backend
  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getNotes();
      setNotes(data);
      setBackendStatus('connected');
    } catch (err) {
      console.error('Failed to fetch notes:', err);
      setBackendStatus('disconnected');

      if (err.code === 'ERR_NETWORK' || !err.response) {
        setError('Backend not connected. Please make sure the Express server is running on port 5000.');
      } else {
        setError(err.response?.data?.error || 'Failed to fetch notes from server.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // CREATE / UPDATE Handler
  const handleSaveNote = async (formData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      if (editingNote) {
        // UPDATE MODE: Call PUT /api/notes/:id
        const updated = await updateNote(editingNote.id, formData);
        setNotes((prevNotes) =>
          prevNotes.map((n) => (n.id === updated.id ? updated : n))
        );
        setEditingNote(null);
        showNotification('Note updated successfully!', 'success');
      } else {
        // CREATE MODE: Call POST /api/notes
        const created = await createNote(formData);
        setNotes((prevNotes) => [created, ...prevNotes]);
        showNotification('Note created successfully!', 'success');
      }
      setBackendStatus('connected');
      return true;
    } catch (err) {
      console.error('Save note error:', err);
      if (err.code === 'ERR_NETWORK' || !err.response) {
        setBackendStatus('disconnected');
        setError('Backend not connected. Failed to save note.');
      } else {
        const errorMsg = err.response?.data?.error || 'Failed to save note.';
        setError(errorMsg);
      }
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // DELETE Handler: Call DELETE /api/notes/:id
  const handleDeleteNote = async (id) => {
    try {
      setError(null);
      await deleteNote(id);
      setNotes((prevNotes) => prevNotes.filter((note) => note.id !== id));
      if (editingNote && editingNote.id === id) {
        setEditingNote(null);
      }
      showNotification('Note deleted successfully!', 'info');
      setBackendStatus('connected');
    } catch (err) {
      console.error('Delete note error:', err);
      if (err.code === 'ERR_NETWORK' || !err.response) {
        setBackendStatus('disconnected');
        setError('Backend not connected. Failed to delete note.');
      } else {
        const errorMsg = err.response?.data?.error || 'Failed to delete note.';
        setError(errorMsg);
      }
    }
  };

  // EDIT Handler: Select note for editing
  const handleEditNote = (note) => {
    setEditingNote(note);
    // Smooth scroll to top on mobile
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cancel Edit Handler
  const handleCancelEdit = () => {
    setEditingNote(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-md">
              📝
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Notes Manager
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Full-Stack CRUD • React + Express + JSON Storage
              </p>
            </div>
          </div>

          {/* Backend Status Pill & Refresh Button */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all">
              {backendStatus === 'connected' && (
                <span className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  API Connected (Port 5000)
                </span>
              )}
              {backendStatus === 'disconnected' && (
                <span className="flex items-center gap-1.5 text-red-700 bg-red-50 border-red-200">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  Backend Offline
                </span>
              )}
              {backendStatus === 'checking' && (
                <span className="flex items-center gap-1.5 text-amber-700 bg-amber-50 border-amber-200">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                  Checking API...
                </span>
              )}
            </div>

            <button
              onClick={fetchNotes}
              disabled={loading}
              title="Refresh notes from server"
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:bg-slate-200 transition-colors disabled:opacity-50"
            >
              <svg
                className={`w-5 h-5 ${loading ? 'animate-spin text-blue-600' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Floating / Banner Notification */}
        {notification && (
          <div
            className={`mb-6 p-4 rounded-xl border flex items-center justify-between shadow-sm animate-fade-in ${
              notification.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-medium">
              <span>{notification.type === 'success' ? '✅' : 'ℹ️'}</span>
              <span>{notification.message}</span>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="text-slate-400 hover:text-slate-600 text-lg leading-none p-1"
            >
              &times;
            </button>
          </div>
        )}

        {/* Global Error Banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start justify-between shadow-sm">
            <div className="flex items-start gap-3">
              <span className="text-xl">⚠️</span>
              <div>
                <p className="font-semibold text-sm">Error Encountered</p>
                <p className="text-sm mt-0.5 text-red-700">{error}</p>
              </div>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 text-lg leading-none p-1"
            >
              &times;
            </button>
          </div>
        )}

        {/* Responsive Grid Layout: Left Column = Form, Right Column = Notes List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Note Form Section */}
          <div className="lg:col-span-5 sticky lg:top-24">
            <NoteForm
              editingNote={editingNote}
              onSave={handleSaveNote}
              onCancelEdit={handleCancelEdit}
              isSubmitting={isSubmitting}
            />
          </div>

          {/* Notes List Section */}
          <div className="lg:col-span-7">
            {loading ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <p className="text-slate-600 font-medium text-sm">Loading notes from server...</p>
              </div>
            ) : (
              <NoteList
                notes={notes}
                onEdit={handleEditNote}
                onDelete={handleDeleteNote}
                editingNoteId={editingNote?.id}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

