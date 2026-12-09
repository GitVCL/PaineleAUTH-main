import { Router, type Request, type Response } from 'express';
import { initializeDataSource } from '../config/data-source.js';
import { asyncHandler } from '../shared/http.js';
import { loginHandler } from './login.js';
import { refreshHandler } from './refresh.js';
import { logoutHandler } from './logout.js';
import { meGetHandler, mePatchHandler } from './me.js';
import { forgotPasswordHandler } from './forgot-password.js';
import { resetPasswordHandler } from './reset-password.js';
import { provisionUserHandler } from './provision-user.js';
import {
  internalListUsers,
  internalGetUser,
  internalGetUserByEmail,
  internalCreateUser,
  internalUpdateUser,
  internalDeleteUser,
  internalSetPassword,
  internalVerifyCredentials,
} from './internal-users.js';
import { docsHandler, openApiHandler } from './docs.js';

/** Router do auth-service. */
export const apiRouter = Router();

/** `GET /health` — estado do processo e do banco. */
apiRouter.get(
  '/health',
  asyncHandler(async (_req: Request, res: Response) => {
    let db = 'down';
    try {
      await initializeDataSource();
      db = 'up';
    } catch {
      db = 'down';
    }
    res.status(200).json({ status: 'ok', db, service: 'auth-service' });
  }),
);

// --- Autenticação ---
apiRouter.post('/auth/login', loginHandler);
apiRouter.post('/auth/refresh', refreshHandler);
apiRouter.post('/auth/logout', logoutHandler);
apiRouter.post('/auth/forgot-password', forgotPasswordHandler);
apiRouter.post('/auth/reset-password', resetPasswordHandler);

// --- Perfil ---
apiRouter.get('/me', meGetHandler);
apiRouter.patch('/me', mePatchHandler);

// --- Interno (server-to-server) ---
apiRouter.post('/internal/provision-user', provisionUserHandler);
// Gestão de contas consumida pelo backend de negócio (X-Internal-Api-Key).
apiRouter.get('/internal/users', internalListUsers);
apiRouter.get('/internal/users/by-email/:email', internalGetUserByEmail);
apiRouter.get('/internal/users/:id', internalGetUser);
apiRouter.post('/internal/users', internalCreateUser);
apiRouter.patch('/internal/users/:id', internalUpdateUser);
apiRouter.delete('/internal/users/:id', internalDeleteUser);
apiRouter.post('/internal/users/:id/password', internalSetPassword);
apiRouter.post('/internal/verify-credentials', internalVerifyCredentials);

// --- Documentação ---
apiRouter.get('/docs', docsHandler);
apiRouter.get('/docs/openapi.json', openApiHandler);
