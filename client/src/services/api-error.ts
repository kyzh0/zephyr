export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function throwIfNotOk(res: Response): Promise<void> {
  if (res.ok) return;
  if (res.status === 401 && sessionStorage.getItem(ADMIN_TOKEN_KEY)) {
    // session expired
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    window.location.assign('/admin/login');
  }
  const body = await res.text().catch(() => '');
  const message =
    body.length > 0 && body.length <= 200 && !body.startsWith('<') ? body : res.statusText;
  throw new ApiError(message, res.status);
}

export const ADMIN_TOKEN_KEY = 'adminToken';

// fetch with the admin session token in the Authorization header
export function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) throw new ApiError('Not signed in', 401);

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers });
}
