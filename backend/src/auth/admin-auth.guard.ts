import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'crypto';

const ADMIN_COOKIE_NAME = 'ecw_admin_session';

interface IncomingHttpRequest {
  headers?: Record<string, string | string[] | undefined>;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyHmacSessionToken(token: string | undefined): boolean {
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() || process.env.JWT_SECRET?.trim();
  if (!secret || !token) {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }

  const [payloadB64, signature] = parts;
  if (!payloadB64 || !signature) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payloadB64)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf-8');
    const expectedBuf = Buffer.from(expectedSignature, 'utf-8');
    if (sigBuf.length !== expectedBuf.length) {
      return false;
    }
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return false;
    }

    const decoded = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf-8'),
    ) as { sub?: unknown; exp?: unknown };

    return (
      decoded?.sub === 'admin' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

@Injectable()
export class AdminAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<IncomingHttpRequest>();
    const headers = request?.headers || {};

    const rawAuth = Array.isArray(headers.authorization)
      ? headers.authorization[0]
      : headers.authorization;
    const apiToken = process.env.ADMIN_API_TOKEN?.trim();

    if (apiToken && rawAuth?.startsWith('Bearer ')) {
      const candidate = rawAuth.slice(7).trim();
      if (candidate && timingSafeEqualStrings(candidate, apiToken)) {
        return true;
      }
    }

    const rawCookie = Array.isArray(headers.cookie)
      ? headers.cookie[0]
      : headers.cookie;
    const cookies = parseCookies(rawCookie);
    if (verifyHmacSessionToken(cookies[ADMIN_COOKIE_NAME])) {
      return true;
    }

    throw new UnauthorizedException('Admin authentication required');
  }
}
