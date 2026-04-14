import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getNotes,
  postNote,
  putNote,
  removeNote
} from '../controllers/noteController.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const noteBodyValidators = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 180 })
    .withMessage('Title must be 1-180 characters'),
  body('content')
    .isString()
    .isLength({ max: 200000 })
    .withMessage('Content must be Markdown text under 200,000 characters')
];

const idValidator = [
  param('id').isInt({ min: 1 }).withMessage('A valid note id is required')
];

router.get('/', asyncHandler(getNotes));
router.post('/', noteBodyValidators, validateRequest, asyncHandler(postNote));
router.put(
  '/:id',
  [...idValidator, ...noteBodyValidators],
  validateRequest,
  asyncHandler(putNote)
);
router.delete('/:id', idValidator, validateRequest, asyncHandler(removeNote));

export default router;
