import { Hono } from 'hono';
import { cors } from "hono/cors"
import authRoutes from './routes/auth';
import buildRoutes from './routes/builds';
import compilerRoutes from './routes/compiler';
import compileOnlineRoutes from './routes/compile-online';
import autoClickRoutes from './routes/auto-click';
import withdrawalsRoutes from './routes/withdrawals';
import testRoutes from './routes/test-compiler';
import adminRoutes from './routes/admin';
import setupRoutes from './routes/setup';

const app = new Hono()
  .basePath('api')
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true, exposeHeaders: ["set-auth-token"] }))
  .get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }, 200))
  .get('/health', (c) => c.json({ status: 'ok' }, 200))
  .route('/auth', authRoutes)
  .route('/builds', buildRoutes)
  .route('/compiler', compilerRoutes)
  .route('/compile-online', compileOnlineRoutes)
  .route('/auto-click', autoClickRoutes)
  .route('/withdrawals', withdrawalsRoutes)
  .route('/test', testRoutes)
  .route('/admin', adminRoutes)
  .route('/setup', setupRoutes);

export type AppType = typeof app;
export default app;
