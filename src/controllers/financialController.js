import financialService from '../services/financialService.js';
import { sendSuccess } from '../utils/response.js';

const financialController = {
  async createRecord(req, res, next) {
    try {
      const { amount, type, category, date, notes } = req.body;
      const record = await financialService.createRecord(
        { amount, type, category, date, notes },
        req.user._id
      );
      return sendSuccess(res, {
        statusCode: 201,
        message: 'Financial record created successfully',
        data: { record },
      });
    } catch (err) {
      next(err);
    }
  },

  async getAllRecords(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        type,
        category,
        startDate,
        endDate,
        sortBy = 'date',
        order = 'desc',
      } = req.query;

      const result = await financialService.getAllRecords({
        page:      parseInt(page, 10),
        limit:     parseInt(limit, 10),
        type,
        category,
        startDate,
        endDate,
        sortBy,
        order,
      });

      return sendSuccess(res, {
        message: 'Records retrieved successfully',
        data: result.records,
        meta: {
          total: result.total,
          page:  result.page,
          limit: result.limit,
          pages: result.pages,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  async getRecordById(req, res, next) {
    try {
      const record = await financialService.getRecordById(req.params.id);
      return sendSuccess(res, { data: { record } });
    } catch (err) {
      next(err);
    }
  },

  async updateRecord(req, res, next) {
    try {
      const record = await financialService.updateRecord(
        req.params.id,
        req.body,
        req.user
      );
      return sendSuccess(res, {
        message: 'Record updated successfully',
        data: { record },
      });
    } catch (err) {
      next(err);
    }
  },

  async deleteRecord(req, res, next) {
    try {
      const result = await financialService.deleteRecord(req.params.id, req.user);
      return sendSuccess(res, { message: result.message });
    } catch (err) {
      next(err);
    }
  },
};

export default financialController;
