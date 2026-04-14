import { query } from '../config/db.js';

const noteFields = `
  id,
  title,
  content,
  created_at,
  updated_at
`;

export async function listNotes(userId) {
  const result = await query(
    `
      SELECT ${noteFields}
      FROM notes
      WHERE user_id = $1
      ORDER BY updated_at DESC, id DESC
    `,
    [userId]
  );

  return result.rows;
}

export async function createNote(userId, { title, content }) {
  const result = await query(
    `
      INSERT INTO notes (user_id, title, content)
      VALUES ($1, $2, $3)
      RETURNING ${noteFields}
    `,
    [userId, title, content]
  );

  return result.rows[0];
}

export async function updateNote(userId, noteId, { title, content }) {
  const result = await query(
    `
      UPDATE notes
      SET title = $3,
          content = $4,
          updated_at = NOW()
      WHERE user_id = $1 AND id = $2
      RETURNING ${noteFields}
    `,
    [userId, noteId, title, content]
  );

  return result.rows[0] || null;
}

export async function deleteNote(userId, noteId) {
  const result = await query(
    `
      DELETE FROM notes
      WHERE user_id = $1 AND id = $2
      RETURNING id
    `,
    [userId, noteId]
  );

  return result.rowCount > 0;
}
