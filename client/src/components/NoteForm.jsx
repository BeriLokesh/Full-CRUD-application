import React, { useState, useEffect } from 'react';

/**
 * NoteForm Component
 * Handles both CREATE and UPDATE modes for notes.
 * 
 * Props:
 * - editingNote: null (Create mode) or note object (Update mode)
 * - onSave: function(noteData) to persist create or update
 * - onCancelEdit: function to cancel edit mode
 * - isSubmitting: boolean loading state for form submission
 */
const NoteForm = ({ editingNote, onSave, onCancelEdit, isSubmitting }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');

  // Synchronize form inputs when editingNote prop changes
  useEffect(() => {
    if (editingNote) {
      // UPDATE mode: populate form with existing note data
      setTitle(editingNote.title || '');
      setContent(editingNote.content || '');
      setFormError('');
    } else {
      // CREATE mode: reset form
      setTitle('');
      setContent('');
      setFormError('');
    }
  }, [editingNote]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validation: title is required
    if (!title.trim()) {
      setFormError('Please enter a note title.');
      return;
    }

    setFormError('');

    const notePayload = {
      title: title.trim(),
      content: content.trim()
    };

    const success = await onSave(notePayload);

    // If successfully saved and not in edit mode, clear the form
    if (success && !editingNote) {
      setTitle('');
      setContent('');
    }
  };

  const handleCancel = () => {
    setTitle('');
    setContent('');
    setFormError('');
    if (onCancelEdit) {
      onCancelEdit();
    }
  };

  const isEditMode = Boolean(editingNote);

  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 transition-all duration-200">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          {isEditMode ? (
            <>
              <span className="text-blue-600">✏️</span> Edit Note
            </>
          ) : (
            <>
              <span className="text-emerald-600">📝</span> Create New Note
            </>
          )}
        </h2>
        {isEditMode && (
          <span className="text-xs font-semibold px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full">
            Editing Note #{editingNote.id.slice(0, 6)}...
          </span>
        )}
      </div>

      {formError && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title Field */}
        <div>
          <label htmlFor="note-title" className="block text-sm font-semibold text-slate-700 mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="note-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Project Roadmap, Grocery List"
            maxLength={120}
            disabled={isSubmitting}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all disabled:opacity-60"
          />
          <div className="flex justify-end mt-1 text-xs text-slate-400">
            {title.length}/120
          </div>
        </div>

        {/* Content Field */}
        <div>
          <label htmlFor="note-content" className="block text-sm font-semibold text-slate-700 mb-1">
            Content
          </label>
          <textarea
            id="note-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note details here..."
            rows={4}
            disabled={isSubmitting}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all disabled:opacity-60 resize-y"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 pt-2">
          {/* Submit Button (CREATE or UPDATE) */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`flex-1 py-2.5 px-5 rounded-lg text-white font-medium shadow-sm transition-all flex items-center justify-center gap-2 ${
              isEditMode
                ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 focus:ring-4 focus:ring-blue-200'
                : 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 focus:ring-4 focus:ring-emerald-200'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                {isEditMode ? 'Saving Changes...' : 'Creating Note...'}
              </>
            ) : (
              <>
                {isEditMode ? 'Save Changes' : '+ Add Note'}
              </>
            )}
          </button>

          {/* Cancel Button (Visible in Edit mode or when form has content) */}
          {(isEditMode || title || content) && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="py-2.5 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-medium transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default NoteForm;

