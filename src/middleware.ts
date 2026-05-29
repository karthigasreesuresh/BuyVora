import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

// Edge-compatible session decoder (no Node-specific crypto imports)
function decodeSession(token: string): SessionUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [base64Payload] = parts;
    const base64 = base64Payload.replace(/-/g, '+').replace(/_/g, '/');
    
    // atob is globally supported in modern browsers, Node.js, and Edge runtimes
    const jsonStr = atob(base64);
    return JSON.parse(jsonStr) as SessionUser;
  } catch (err) {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get('buyvora_session')?.value;
  const user = token ? decodeSession(token) : null;
  const { pathname } = request.nextUrl;

  // 1. Admin Protections
  if (pathname.startsWith('/admin')) {
    if (!user || user.role !== 'admin') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('error', 'unauthorized');
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. User Protections
  if (
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/orders') ||
    pathname.startsWith('/profile')
  ) {
    if (!user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/checkout',
    '/orders/:path*',
    '/profile/:path*'
  ]
};
