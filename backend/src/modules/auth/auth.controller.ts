import type { RequestHandler } from 'express';
import * as authService from './auth.service';
import type { LoginInput } from './auth.schema';

// Thin controller: reads validated input, delegates to the service, shapes the
// HTTP response. (Synchronous throws from the service are caught by Express and
// forwarded to the centralized error middleware.)
export const login: RequestHandler = (_req, res) => {
  const { email, password } = res.locals.body as LoginInput;
  res.json(authService.login(email, password));
};
