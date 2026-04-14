import {
  createNote,
  deleteNote,
  listNotes,
  updateNote
} from '../models/noteModel.js';
import { AppError } from '../utils/AppError.js';

export async function getNotes(req, res) {
  const notes = await listNotes(req.user.id);
  res.json(notes);
}

export async function postNote(req, res) {
  const note = await createNote(req.user.id, req.body);
  res.status(201).json(note);
}

export async function putNote(req, res) {
  const note = await updateNote(req.user.id, req.params.id, req.body);

  if (!note) {
    throw new AppError('Note not found', 404);
  }

  res.json(note);
}

export async function removeNote(req, res) {
  const removed = await deleteNote(req.user.id, req.params.id);

  if (!removed) {
    throw new AppError('Note not found', 404);
  }

  res.status(204).send();
}
