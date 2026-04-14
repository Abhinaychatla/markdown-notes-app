import { query } from '../config/db.js';

const userFields = `
  id,
  name,
  email,
  created_at,
  updated_at
`;

export async function findUserByEmail(email) {
  const result = await query(
    `SELECT ${userFields}, password_hash FROM users WHERE LOWER(email) = LOWER($1)`,
    [email]
  );
  return result.rows[0] || null;
}

export async function findUserById(id) {
  const result = await query(`SELECT ${userFields} FROM users WHERE id = $1`, [id]);
  return result.rows[0] || null;
}

export async function createUser({ name, email, passwordHash }) {
  const result = await query(
    `
      INSERT INTO users (name, email, password_hash)
      VALUES ($1, LOWER($2), $3)
      RETURNING ${userFields}
    `,
    [name, email, passwordHash]
  );

  return result.rows[0];
}
