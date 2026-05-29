import crypto from 'crypto';
import { cookies } from 'next/headers';

const SECRET_KEY = process.env.SESSION_SECRET || 'buyvora_super_secret_session_key_2026_minimum_32_chars';
const SESSION_COOKIE_NAME = 'buyvora_session';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

// Sign payload to create a secure session token
export function signSession(data: SessionUser): string {
  const payloadStr = JSON.stringify(data);
  const base64Payload = Buffer.from(payloadStr).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SECRET_KEY)
    .update(base64Payload)
    .digest('base64url');
  return `${base64Payload}.${signature}`;
}

// Verify and decode a session token
export function verifySession(token: string): SessionUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [base64Payload, signature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', SECRET_KEY)
      .update(base64Payload)
      .digest('base64url');
    
    // Constant time comparison to prevent timing attacks
    const sigBuffer = Buffer.from(signature);
    const expBuffer = Buffer.from(expectedSignature);
    if (sigBuffer.length !== expBuffer.length || !crypto.timingSafeEqual(sigBuffer, expBuffer)) {
      return null;
    }

    const payloadStr = Buffer.from(base64Payload, 'base64url').toString('utf8');
    return JSON.parse(payloadStr) as SessionUser;
  } catch (err) {
    return null;
  }
}

// Server Side: Set cookie session
export async function setSessionCookie(user: SessionUser) {
  const token = signSession(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/'
  });
}

// Server Side: Clear cookie session
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

// Server Side: Retrieve session user
export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(SESSION_COOKIE_NAME);
    if (!cookie || !cookie.value) return null;
    return verifySession(cookie.value);
  } catch (e) {
    return null;
  }
}
