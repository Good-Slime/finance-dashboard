import FinancialRecord from '../models/FinancialRecord.js';

/**
 * FinancialRepository — all direct DB interactions for FinancialRecord.
 * Handles queries, pagination, filtering, and aggregations.
 */

const financialRepository = {
  async create(data) {
    return FinancialRecord.create(data);
  },

  async findById(id) {
    return FinancialRecord.findById(id).populate('createdBy', 'name email role');
  },

  async findAll({ page = 1, limit = 10, type, category, startDate, endDate, createdBy, sortBy = 'date', order = 'desc' } = {}) {
    const filter = {};

    if (type)      filter.type     = type;
    if (category)  filter.category = category;
    if (createdBy) filter.createdBy = createdBy;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate)   filter.date.$lte = new Date(endDate);
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      FinancialRecord.find(filter)
        .populate('createdBy', 'name email')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      FinancialRecord.countDocuments(filter),
    ]);

    return { records, total, page, limit, pages: Math.ceil(total / limit) };
  },

  async updateById(id, data) {
    return FinancialRecord.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  },

  // Soft delete — marks the record as deleted rather than removing it
  async softDeleteById(id) {
    return FinancialRecord.findByIdAndUpdate(
      id,
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
  },

  // --- Aggregation queries for dashboard ---

  async getTotals() {
    const result = await FinancialRecord.aggregate([
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const totals = { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
    result.forEach(({ _id, total, count }) => {
      if (_id === 'income')  { totals.income  = total; totals.incomeCount  = count; }
      if (_id === 'expense') { totals.expense = total; totals.expenseCount = count; }
    });
    totals.netBalance = totals.income - totals.expense;
    return totals;
  },

  async getCategoryTotals() {
    return FinancialRecord.aggregate([
      {
        $group: {
          _id: { category: '$category', type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      {
        $group: {
          _id: '$_id.category',
          breakdown: {
            $push: { type: '$_id.type', total: '$total', count: '$count' },
          },
          categoryTotal: { $sum: '$total' },
        },
      },
      { $sort: { categoryTotal: -1 } },
    ]);
  },

  async getMonthlyTrend({ months = 6 } = {}) {
    const since = new Date();
    since.setMonth(since.getMonth() - months);

    return FinancialRecord.aggregate([
      { $match: { date: { $gte: since } } },
      {
        $group: {
          _id: {
            year:  { $year:  '$date' },
            month: { $month: '$date' },
            type:  '$type',
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  },

  async getWeeklyTrend({ weeks = 8 } = {}) {
    const since = new Date();
    since.setDate(since.getDate() - weeks * 7);

    return FinancialRecord.aggregate([
      { $match: { date: { $gte: since } } },
      {
        $group: {
          _id: {
            year: { $isoWeekYear: '$date' },
            week: { $isoWeek: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } },
    ]);
  },

  async getRecentActivity(limit = 5) {
    return FinancialRecord.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(limit);
  },
};

export default financialRepository;
