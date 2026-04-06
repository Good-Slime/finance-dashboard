import 'dotenv/config';
import express from 'express';
import connectDB from './config/db.js';
import errorHandler from './middlewares/errorHandler.js';
import AppError from './utils/AppError.js';

import authRoutes       from './routes/authRoutes.js';
import userRoutes       from './routes/userRoutes.js';
import financialRoutes  from './routes/financialRoutes.js';
import dashboardRoutes  from './routes/dashboardRoutes.js';

await connectDB();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Finance Dashboard API',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

app.use('/api/auth',      authRoutes);
app.use('/api/users',     userRoutes);
app.use('/api/records',   financialRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.all('*', (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`   Health check → http://localhost:${PORT}/health`);
});

export default app;
