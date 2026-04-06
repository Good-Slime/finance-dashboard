import authService from '../services/authService.js';
import { sendSuccess } from '../utils/response.js';

const authController = {
  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;
      const { user, token } = await authService.register({ name, email, password });

      return sendSuccess(res, {
        statusCode: 201,
        message: 'Account created successfully',
        data: { user, token },
      });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const { user, token } = await authService.login({ email, password });

      return sendSuccess(res, {
        message: 'Logged in successfully',
        data: { user, token },
      });
    } catch (err) {
      next(err);
    }
  },

  async getMe(req, res, next) {
    try {
      const user = await authService.getMe(req.user._id);
      return sendSuccess(res, { data: { user } });
    } catch (err) {
      next(err);
    }
  },
};

export default authController;
