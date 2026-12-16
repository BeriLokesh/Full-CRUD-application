import axios from 'axios';

// Create configured Axios instance pointing to Express backend
const notesApiClient = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 8000 // 8 second timeout to quickly detect backend connectivity issues
});

// READ ALL: Fetch all notes from backend
export const getNotes = async () => {
  const response = await notesApiClient.get('/notes');
  return response.data;
};

// READ ONE: Fetch single note by ID
export const getNoteById = async (id) => {
  const response = await notesApiClient.get(`/notes/${id}`);
  return response.data;
};

// CREATE: Post new note { title, content }
export const createNote = async (noteData) => {
  const response = await notesApiClient.post('/notes', noteData);
  return response.data;
};

// UPDATE: Put updated note by ID
export const updateNote = async (id, noteData) => {
  const response = await notesApiClient.put(`/notes/${id}`, noteData);
  return response.data;
};

// DELETE: Delete note by ID
export const deleteNote = async (id) => {
  const response = await notesApiClient.delete(`/notes/${id}`);
  return response.data;
};

export default notesApiClient;

