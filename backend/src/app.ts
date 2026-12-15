import cors from 'cors';
import express, { type Express } from 'express';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { swaggerDocument } from './docs/swaggerDocument.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFoundHandler } from './middlewares/notFoundHandler.js';
import { apiRouter } from './routes/index.js';

export const createApp = (): Express => {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: env.corsOrigins }));
  app.use(express.json({ limit: '100kb' }));

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // API documentation: http://localhost:4000/api-docs
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.get('/', (_req, res) => {
    res.redirect('/api-docs');
  });

  app.use('/api', apiRouter);

  // Must be registered after all routes
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
