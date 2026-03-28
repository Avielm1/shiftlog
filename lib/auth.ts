import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';

export interface SessionData {
  userId?: number;
  businessId?: number;
  name?: string;
  role?: string;
}

export const sessionOptions = {
  password: 'shiftlog-secret-key-at-least-32-chars-long!!',
  cookieName: 'shiftlog_session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax' as const,
  },
};

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}
