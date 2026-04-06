import jwt from 'jsonwebtoken';
import userRepository from '../repositories/userRepository.js';
import AppError from '../utils/AppError.js';

const authService ={
  async register({ name, email, password, role = 'viewer' }){
    const exists = await userRepository.existsByEmail(email);
    if (exists){
      throw new AppError('An account with this email already exists', 409);
    }
    const user = await userRepository.create({ name, email, password, role: 'viewer' });
    const token = generateToken(user._id);

    return{ user, token };
  },

  async login({ email, password }){
    const user = await userRepository.findByEmailWithPassword(email);
    if (!user){
      throw new AppError('Invalid email or password', 401);
    }
    if (user.status === 'inactive'){
      throw new AppError('Your account is inactive. Please contact an administrator.', 403);
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch){
      throw new AppError('Invalid email or password', 401);
    }
    const token = generateToken(user._id);
    const userObj = user.toJSON();
    return{ user: userObj, token };
  },
  async getMe(userId){
    const user = await userRepository.findById(userId);
    if (!user){
      throw new AppError('User not found', 404);
    }
    return user;
  },
};

function generateToken(userId){
  return jwt.sign({ id: userId }, process.env.JWT_SECRET,{
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}
export default authService;
