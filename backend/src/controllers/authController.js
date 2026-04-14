import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { createUser, findUserByEmail } from '../models/userModel.js';
import { AppError } from '../utils/AppError.js';

function signToken(user) {
  return jwt.sign({}, env.jwtSecret, {
    subject: String(user.id),
    expiresIn: env.jwtExpiresIn
  });
}

function toAuthPayload(user) {
  return {
    accessToken: signToken(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      created_at: user.created_at,
      updated_at: user.updated_at
    }
  };
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await createUser({ name, email, passwordHash });

  res.status(201).json(toAuthPayload(user));
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await findUserByEmail(email);

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const validPassword = await bcrypt.compare(password, user.password_hash);
  if (!validPassword) {
    throw new AppError('Invalid email or password', 401);
  }

  res.json(toAuthPayload(user));
}

export function me(req, res) {
  res.json(req.user);
}
