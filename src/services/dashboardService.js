import financialRepository from '../repositories/financialRepository.js';

const dashboardService = {
  async getSummary() {
    const totals = await financialRepository.getTotals();
    return totals;
  },

  async getCategoryBreakdown() {
    const raw = await financialRepository.getCategoryTotals();

     return raw.map((cat) => {
      const income  = cat.breakdown.find((b) => b.type === 'income')?.total  ?? 0;
      const expense = cat.breakdown.find((b) => b.type === 'expense')?.total ?? 0;
      return {
        category:     cat._id,
        totalAmount:  cat.categoryTotal,
        income,
        expense,
        netBalance:   income - expense,
      };
    });
  },

  async getMonthlyTrend({ months = 6 } = {}) {
    const raw = await financialRepository.getMonthlyTrend({ months });

    const map = {};
    raw.forEach(({ _id, total }) => {
      const key = `${_id.year}-${String(_id.month).padStart(2, '0')}`;
      if (!map[key]) map[key] = { label: key, income: 0, expense: 0 };
      map[key][_id.type] = total;
    });

    return Object.values(map)
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((entry) => ({
        ...entry,
        net: entry.income - entry.expense,
      }));
  },

  async getWeeklyTrend({ weeks = 8 } = {}) {
    const raw = await financialRepository.getWeeklyTrend({ weeks });

    const map = {};
    raw.forEach(({ _id, total }) => {
      const key = `${_id.year}-W${String(_id.week).padStart(2, '0')}`;
      if (!map[key]) map[key] = { label: key, income: 0, expense: 0 };
      map[key][_id.type] = total;
    });

    return Object.values(map)
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((entry) => ({
        ...entry,
        net: entry.income - entry.expense,
      }));
  },

  async getRecentActivity(limit = 5) {
    return financialRepository.getRecentActivity(limit);
  },

  async getFullDashboard() {
    const [summary, categories, monthly, recent] = await Promise.all([
      dashboardService.getSummary(),
      dashboardService.getCategoryBreakdown(),
      dashboardService.getMonthlyTrend({ months: 6 }),
      dashboardService.getRecentActivity(5),
    ]);

    return { summary, categories, monthly, recent };
  },
};

export default dashboardService;
