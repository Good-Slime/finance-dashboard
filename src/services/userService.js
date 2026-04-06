import userRepository from '../repositories/userRepository.js';
import AppError from '../utils/AppError.js';

const userService = {
  async getAllUsers(filters) {
    return userRepository.findAll(filters);
  },

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError('User not found', 404);
    return user;
  },

  async createUser({ name, email, password, role, status }, requestingAdmin) {
    const exists = await userRepository.existsByEmail(email);
    if (exists) throw new AppError('A user with this email already exists', 409);

    const user = await userRepository.create({ name, email, password, role, status });
    return user;
  },

  async updateUser(id, updateData, requestingUserId) {
    const target = await userRepository.findById(id);
    if (!target) throw new AppError('User not found', 404);

    if (
      String(target._id) === String(requestingUserId) &&
      updateData.status === 'inactive'
    ) {
      throw new AppError('You cannot deactivate your own account', 400);
    }

    delete updateData.password;

    if (updateData.email && updateData.email !== target.email) {
      const exists = await userRepository.existsByEmail(updateData.email);
      if (exists) throw new AppError('Email already in use by another account', 409);
    }

    const updated = await userRepository.updateById(id, updateData);
    return updated;
  },

  async deleteUser(id, requestingUserId) {
    const target = await userRepository.findById(id);
    if (!target) throw new AppError('User not found', 404);

    if (String(target._id) === String(requestingUserId)) {
      throw new AppError('You cannot delete your own account', 400);
    }

    await userRepository.deleteById(id);
    return { message:'User deleted successfully' };
  },

  async changeUserStatus(id, status, requestingUserId) {
    return userService.updateUser(id, { status }, requestingUserId);
  },
};

export default userService;
