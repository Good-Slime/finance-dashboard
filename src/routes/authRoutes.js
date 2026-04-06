import { Router } from 'express';
import authController from '../controllers/authController.js';
import { protect } from '../middlewares/auth.js';
import { registerValidator, loginValidator, validate } from '../middlewares/validators.js';

const router = Router();

router.post('/register', registerValidator, validate, authController.register);

router.post('/login', loginValidator, validate, authController.login);
router.get('/me', protect, authController.getMe);

export default router;
