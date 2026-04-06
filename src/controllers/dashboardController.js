import dashboardService from '../services/dashboardService.js';
import { sendSuccess } from '../utils/response.js';

const dashboardController = {
  async getFullDashboard(req, res, next) {
    try {
      const data = await dashboardService.getFullDashboard();
      return sendSuccess(res, {
        message: 'Dashboard data retrieved successfully',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async getSummary(req, res, next) {
    try {
      const summary = await dashboardService.getSummary();
      return sendSuccess(res, { data: { summary } });
    } catch (err) {
      next(err);
    }
  },

  async getCategoryBreakdown(req, res, next) {
    try {
      const categories = await dashboardService.getCategoryBreakdown();
      return sendSuccess(res, { data: { categories } });
    } catch (err) {
      next(err);
    }
  },

  async getMonthlyTrend(req, res, next) {
    try {
      const months = parseInt(req.query.months, 10) || 6;
      const trend  = await dashboardService.getMonthlyTrend({ months });
      return sendSuccess(res, { data: { trend } });
    } catch (err) {
      next(err);
    }
  },

  async getWeeklyTrend(req, res, next) {
    try {
      const weeks = parseInt(req.query.weeks, 10) || 8;
      const trend = await dashboardService.getWeeklyTrend({ weeks });
      return sendSuccess(res, { data: { trend } });
    } catch (err) {
      next(err);
    }
  },

  async getRecentActivity(req, res, next) {
    try {
      const limit    = parseInt(req.query.limit, 10) || 5;
      const activity = await dashboardService.getRecentActivity(limit);
      return sendSuccess(res, { data: { activity } });
    } catch (err) {
      next(err);
    }
  },
};

export default dashboardController;
