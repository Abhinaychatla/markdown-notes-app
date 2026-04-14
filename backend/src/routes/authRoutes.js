import { Router } from 'express';
import { body } from 'express-validator';
import { login, me, register } from '../controllers/authController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const passwordMessage =
  'Password must be 8-128 characters and include uppercase, lowercase, and a number';

router.post(
  '/register',
  [
    body('name')
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Name must be 2-120 characters'),
    body('email').trim().isEmail().normalizeEmail().withMessage('A valid email is required'),
    body('password')
      .isLength({ min: 8, max: 128 })
      .matches(/[a-z]/)
      .matches(/[A-Z]/)
      .matches(/[0-9]/)
      .withMessage(passwordMessage)
  ],
  validateRequest,
  asyncHandler(register)
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().normalizeEmail().withMessage('A valid email is required'),
    body('password').isString().notEmpty().withMessage('Password is required')
  ],
  validateRequest,
  asyncHandler(login)
);

router.get('/me', authenticate, me);

export default router;
