import financialRepository from '../repositories/financialRepository.js';
import AppError from '../utils/AppError.js';

const financialService = {
  async createRecord(data, userId) {
    return financialRepository.create({ ...data, createdBy: userId });
  },

  async getAllRecords(filters) {
    return financialRepository.findAll(filters);
  },

  async getRecordById(id) {
    const record = await financialRepository.findById(id);
    if (!record) throw new AppError('Financial record not found', 404);
    return record;
  },

  async updateRecord(id, updateData, requestingUser) {
    const record = await financialRepository.findById(id);
    if (!record) throw new AppError('Financial record not found', 404);

    const isOwner = String(record.createdBy._id) === String(requestingUser._id);
    const isAdmin = requestingUser.role === 'admin';

    if (!isOwner && !isAdmin) {
      throw new AppError('You are not authorized to update this record', 403);
    }

    delete updateData.createdBy;

    return financialRepository.updateById(id, updateData);
  },

  async deleteRecord(id, requestingUser) {
    const record = await financialRepository.findById(id);
    if (!record) throw new AppError('Financial record not found', 404);

    const isOwner = String(record.createdBy._id) === String(requestingUser._id);
    const isAdmin = requestingUser.role === 'admin';

    if (!isOwner && !isAdmin) {
      throw new AppError('You are not authorized to delete this record', 403);
    }

    await financialRepository.softDeleteById(id);
    return { message: 'Record deleted successfully' };
  },
};

export default financialService;
