import express, { type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';

import { User, hashPassword, logger, verifyPassword } from '@zephyr/shared';
import { signAdminToken } from '../lib/adminAuth';

const router = express.Router();

type AuthBody = {
  username: unknown;
  password: unknown;
};

type AuthResponse = {
  token: string;
  expiresAt: number;
};

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true
});

// verified against when the username doesn't exist, so response time doesn't reveal valid usernames
const dummyHashPromise = hashPassword('dummy-password');

router.post(
  '/',
  loginLimiter,
  async (
    req: Request<Record<string, never>, AuthResponse, AuthBody>,
    res: Response<AuthResponse>
  ) => {
    const { username, password } = req.body ?? {};

    // must be plain strings, otherwise a body like {"$ne": null} would be treated as a query operator
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
      res.sendStatus(400);
      return;
    }

    const user = await User.findOne({ username }).lean();

    // always run a verify, so response time doesn't reveal whether the username exists
    const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHashPromise));

    if (!user?.passwordHash || !valid) {
      logger.warn(`Failed admin sign in for "${username.slice(0, 50)}"`, { service: 'admin' });
      res.sendStatus(401);
      return;
    }

    res.json(signAdminToken(user.username));
  }
);

export default router;
