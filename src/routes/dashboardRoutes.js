import { Router } from 'express';
import dashboardController from '../controllers/dashboardController.js';
import { protect } from '../middlewares/auth.js';
import { requiresAtLeast } from '../middlewares/rbac.js';

const router = Router();
router.use(protect, requiresAtLeast('viewer'));
router.get('/', dashboardController.getFullDashboard);
router.get('/summary', dashboardController.getSummary);
router.get('/categories', dashboardController.getCategoryBreakdown);
router.get(
  '/trends/monthly',
  requiresAtLeast('analyst'),
  dashboardController.getMonthlyTrend
);
router.get(
  '/trends/weekly',
  requiresAtLeast('analyst'),
  dashboardController.getWeeklyTrend
);
router.get('/recent', dashboardController.getRecentActivity);

export default router;
