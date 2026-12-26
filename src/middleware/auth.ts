import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

const SHOULD_CHECK_REVOKED = process.env.FIREBASE_CHECK_REVOKED === 'true';

function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/id-token-expired':
      return 'Your sign-in session has expired. Please sign in again.';
    case 'auth/id-token-revoked':
      return 'Your sign-in session has been revoked. Please sign in again.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    default:
      return 'Invalid or expired sign-in session.';
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token is empty.' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token, SHOULD_CHECK_REVOKED);
    next();
    return;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: getAuthErrorMessage(error) });
    return;
  }
};
