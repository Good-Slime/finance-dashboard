import { Router } from 'express';
import financialController from '../controllers/financialController.js';
import { protect } from '../middlewares/auth.js';
import { restrictTo, requiresAtLeast } from '../middlewares/rbac.js';
import {
  createRecordValidator,
  updateRecordValidator,
  mongoIdParam,
  paginationQuery,
  validate,
} from '../middlewares/validators.js';

const router = Router();

// All financial routes require authentication
router.use(protect);

/**
 * @route  GET /api/records
 * @access viewer, analyst, admin
 * @desc   List records with filtering and pagination
 * @query  page, limit, type, category, startDate, endDate, sortBy, order
 */
router.get(
  '/',
  requiresAtLeast('viewer'),
  paginationQuery,
  validate,
  financialController.getAllRecords
);

/**
 * @route  POST /api/records
 * @access analyst, admin
 * @desc   Create a new financial record
 */
router.post(
  '/',
  requiresAtLeast('analyst'),
  createRecordValidator,
  validate,
  financialController.createRecord
);

/**
 * @route  GET /api/records/:id
 * @access viewer, analyst, admin
 * @desc   Get a single record by ID
 */
router.get(
  '/:id',
  requiresAtLeast('viewer'),
  mongoIdParam,
  validate,
  financialController.getRecordById
);

/**
 * @route  PATCH /api/records/:id
 * @access analyst (own records), admin (all records)
 * @desc   Update a financial record
 */
router.patch(
  '/:id',
  requiresAtLeast('analyst'),
  updateRecordValidator,
  validate,
  financialController.updateRecord
);

/**
 * @route  DELETE /api/records/:id
 * @access analyst (own records), admin (all records)
 * @desc   Soft-delete a financial record
 */
router.delete(
  '/:id',
  requiresAtLeast('analyst'),
  mongoIdParam,
  validate,
  financialController.deleteRecord
);

export default router;
