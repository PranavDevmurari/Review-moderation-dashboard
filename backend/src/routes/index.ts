import { Router } from 'express';
import mongoose from 'mongoose';
import { reviewRouter } from './reviewRoutes.js';

export const apiRouter = Router();

// GET /api/health  -> quick check that the server and database are up
apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

apiRouter.use('/reviews', reviewRouter);
