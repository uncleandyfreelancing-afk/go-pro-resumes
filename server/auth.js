import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const SESSION_SECONDS = 7 * 24 * 60 * 60;
export const SESSION_COOKIE = 'gpr_session';

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt:${salt.toString('base64')}:${hash.toString('base64')}`;
}

export async function verifyPassword(password, stored) {
  try {
    const [algorithm, salt, expected] = stored.split(':');
    if (algorithm !== 'scrypt') return false;
    const actual = await scryptAsync(password, Buffer.from(salt, 'base64'), 64);
    const expectedBuffer = Buffer.from(expected, 'base64');
    return actual.length === expectedBuffer.length && timingSafeEqual(actual, expectedBuffer);
  } catch {
    return false;
  }
}

function signature(payload, secret) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createSessionToken(user, secret) {
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({
    sub: user.id,
    email: user.email,
    name: user.name,
    iat: now,
    exp: now + SESSION_SECONDS,
  })).toString('base64url');
  return `${payload}.${signature(payload, secret)}`;
}

export function getSessionUser(req, secret) {
  try {
    const cookies = Object.fromEntries((req.headers.cookie || '').split(';').map((part) => {
      const index = part.indexOf('=');
      return index === -1 ? [part.trim(), ''] : [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1))];
    }));
    const token = cookies[SESSION_COOKIE];
    if (!token) return null;
    const [payload, suppliedSignature] = token.split('.');
    if (!payload || !suppliedSignature) return null;
    const expected = Buffer.from(signature(payload, secret));
    const supplied = Buffer.from(suppliedSignature);
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
    const user = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!user.sub || !user.email || !user.name || user.exp * 1000 <= Date.now()) return null;
    return user;
  } catch {
    return null;
  }
}

export function sessionCookie(token, secure) {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_SECONDS}${secure ? '; Secure' : ''}`;
}

export function clearedSessionCookie(secure) {
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure ? '; Secure' : ''}`;
}
