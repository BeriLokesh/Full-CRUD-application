import React from 'react';

/**
 * NoteList Component
 * Renders the collection of notes as responsive cards.
 * 
 * Props:
 * - notes: Array of note objects [{ id, title, content, createdAt, updatedAt }]
 * - onEdit: function(note) to populate NoteForm with existing note
 * - onDelete: function(id) to delete note
 * - editingNoteId: string/null to highlight the note currently being edited
 */
const NoteList = ({ notes, onEdit, onDelete, editingNoteId }) => {
  // Format ISO timestamp into human-readable date & time
  const formatDateTime = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  // DELETE handler with confirmation dialog
  const handleDeleteClick = (note) => {
    const isConfirmed = window.confirm(
      `Are you sure you want to delete "${note.title}"?\nThis action cannot be undone.`
    );
    if (isConfirmed) {
      onDelete(note.id);
    }
  };

  // Empty state rendering
  if (!notes || notes.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-dashed border-slate-300 p-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center text-3xl">
          📝
        </div>
        <h3 className="text-lg font-bold text-slate-700 mb-1">
          No notes yet
        </h3>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">
          Create your first note using the form to get started. Your notes are stored directly in your Express backend!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <span>📋</span> All Notes
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold">
            {notes.length}
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {notes.map((note) => {
          const isCurrentEditing = editingNoteId === note.id;

          return (
            <div
              key={note.id}
              className={`bg-white rounded-xl shadow-sm border p-5 transition-all duration-200 flex flex-col justify-between hover:shadow-md ${
                isCurrentEditing
                  ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Note Content */}
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-bold text-slate-900 text-lg leading-snug break-words">
                    {note.title}
                  </h3>
                  {isCurrentEditing && (
                    <span className="flex-shrink-0 text-xs font-semibold px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                      Editing
                    </span>
                  )}
                </div>

                <p className="text-slate-600 text-sm whitespace-pre-wrap break-words leading-relaxed mb-4">
                  {note.content ? note.content : (
                    <span className="italic text-slate-400">No content provided</span>
                  )}
                </p>
              </div>

              {/* Card Footer: Metadata and Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-auto text-xs">
                <span className="text-slate-400" title={`Created: ${note.createdAt}`}>
                  {formatDateTime(note.updatedAt || note.createdAt)}
                </span>

                <div className="flex items-center gap-2">
                  {/* EDIT Button */}
                  <button
                    onClick={() => onEdit(note)}
                    className="px-3 py-1.5 rounded-md font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 active:bg-blue-200 transition-colors flex items-center gap-1"
                    title="Edit Note"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>

                  {/* DELETE Button */}
                  <button
                    onClick={() => handleDeleteClick(note)}
                    className="px-3 py-1.5 rounded-md font-medium text-red-600 bg-red-50 hover:bg-red-100 active:bg-red-200 transition-colors flex items-center gap-1"
                    title="Delete Note"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NoteList;

