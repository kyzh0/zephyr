import { createHmac, timingSafeEqual } from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';

const TOKEN_TTL_SECONDS = 12 * 60 * 60;

type TokenPayload = { u: string; exp: number };

function getSecret(): string {
  const secret = process.env.ADMIN_TOKEN_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('ADMIN_TOKEN_SECRET must be set (min 32 chars)');
  }
  return secret;
}

function sign(body: string): string {
  return createHmac('sha256', getSecret()).update(body).digest('base64url');
}

export function assertAdminAuthConfigured(): void {
  getSecret();
}

export function signAdminToken(username: string): { token: string; expiresAt: number } {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  const body = Buffer.from(JSON.stringify({ u: username, exp } satisfies TokenPayload)).toString(
    'base64url'
  );
  return { token: `${body}.${sign(body)}`, expiresAt: exp * 1000 };
}

// returns the signed-in admin, or null if the request has no valid, unexpired token
export function authenticateAdmin(req: { headers: IncomingHttpHeaders }): {
  username: string;
} | null {
  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return null;
  }

  const [body, sig, extra] = token.split('.');
  if (!body || !sig || extra !== undefined) {
    return null;
  }

  const expected = Buffer.from(sign(body));
  const actual = Buffer.from(sig);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as TokenPayload;
    if (typeof payload.u !== 'string' || typeof payload.exp !== 'number') {
      return null;
    }
    if (payload.exp * 1000 < Date.now()) {
      return null;
    }
    return { username: payload.u };
  } catch {
    return null;
  }
}
