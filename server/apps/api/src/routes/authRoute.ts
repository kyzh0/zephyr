import { timingSafeEqual } from 'node:crypto';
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

function legacyMatches(input: string, stored: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(stored);
  return a.length === b.length && timingSafeEqual(a, b);
}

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

    let valid = false;
    if (user?.passwordHash) {
      valid = await verifyPassword(password, user.passwordHash);
    } else if (user?.password) {
      // legacy plaintext account, upgrade to a hash on first successful login
      valid = legacyMatches(password, user.password);
      if (valid) {
        await User.updateOne(
          { _id: user._id },
          { $set: { passwordHash: await hashPassword(password) }, $unset: { password: '' } }
        );
        logger.info(`Admin password upgraded to hash for ${username}`, { service: 'admin' });
      }
    } else {
      await verifyPassword(password, await dummyHashPromise);
    }

    if (!user || !valid) {
      logger.warn(`Failed admin sign in for "${username.slice(0, 50)}"`, { service: 'admin' });
      res.sendStatus(401);
      return;
    }

    res.json(signAdminToken(user.username));
  }
);

export default router;
