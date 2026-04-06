import { Router } from 'express';
import userController from '../controllers/userController.js';
import { protect } from '../middlewares/auth.js';
import { restrictTo } from '../middlewares/rbac.js';
import {
  createUserValidator,
  updateUserValidator,
  mongoIdParam,
  paginationQuery,
  validate,
} from '../middlewares/validators.js';
import { body } from 'express-validator';

const router = Router();

router.use(protect, restrictTo('admin'));
router.get('/', paginationQuery, validate, userController.getAllUsers);
router.post('/', createUserValidator, validate, userController.createUser);
router.get('/:id', mongoIdParam, validate, userController.getUserById);
router.patch('/:id', updateUserValidator, validate, userController.updateUser);
router.delete('/:id', mongoIdParam, validate, userController.deleteUser);
router.patch(
  '/:id/status',
  mongoIdParam,
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
  validate,
  userController.changeUserStatus
);

export default router;
