import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

export function validateRequest(req, _res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    next();
    return;
  }

  const message = result
    .array()
    .map((error) => error.msg)
    .join(', ');

  next(new AppError(message, 400));
}
