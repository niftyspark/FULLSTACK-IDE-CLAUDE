import { createMiddleware } from 'hono/factory';
import type { Env, AppVariables } from '../types/env';

let cachedJWKS: JsonWebKey[] | null = null;
let jwksCachedAt = 0;
const JWKS_CACHE_TTL = 60 * 60 * 1000;

export const authMiddleware = createMiddleware<{
  Bindings: Env;
  Variables: AppVariables;
}>(async (c, next) => {
  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json(
      {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Missing or invalid Authorization header. Expected: Bearer <token>',
        },
      },
      401
    );
  }

  const token = authHeader.slice(7);

  try {
    const [headerB64] = token.split('.');
    const headerJson = atob(headerB64.replace(/-/g, '+').replace(/_/g, '/'));
    const header = JSON.parse(headerJson) as { kid: string; alg: string };

    const now = Date.now();
    if (!cachedJWKS || now - jwksCachedAt > JWKS_CACHE_TTL) {
      const jwksResponse = await fetch(
        'https://api.clerk.com/v1/jwks',
        {
          headers: {
            Authorization: `Bearer ${c.env.CLERK_SECRET_KEY}`,
          },
        }
      );

      if (!jwksResponse.ok) {
        throw new Error('Failed to fetch JWKS from Clerk');
      }

      const jwksData = (await jwksResponse.json()) as { keys: JsonWebKey[] };
      cachedJWKS = jwksData.keys;
      jwksCachedAt = now;
    }

    const signingKey = cachedJWKS.find((key) => key.kid === header.kid);

    if (!signingKey) {
      throw new Error('No matching key found in JWKS');
    }

    const publicKey = await crypto.subtle.importKey(
      'jwk',
      signingKey,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const [headerPart, payloadPart, signaturePart] = token.split('.');
    const signedData = new TextEncoder().encode(`${headerPart}.${payloadPart}`);
    const signature = Uint8Array.from(
      atob(signaturePart.replace(/-/g, '+').replace(/_/g, '/')),
      (c) => c.charCodeAt(0)
    );

    const isValid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      publicKey,
      signature,
      signedData
    );

    if (!isValid) {
      throw new Error('JWT signature verification failed');
    }

    const payloadJson = atob(
      payloadPart.replace(/-/g, '+').replace(/_/g, '/')
    );
    const payload = JSON.parse(payloadJson) as {
      sub: string;
      exp: number;
      nbf: number;
      iat: number;
      iss: string;
    };

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < nowSeconds) {
      throw new Error('JWT has expired');
    }

    if (payload.nbf && payload.nbf > nowSeconds) {
      throw new Error('JWT is not yet valid');
    }

    const userId = payload.sub;

    if (!userId) {
      throw new Error('JWT missing subject (user ID)');
    }

    c.set('userId', userId);
    await next();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid token';
    return c.json(
      {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: `Authentication failed: ${message}`,
        },
      },
      401
    );
  }
});
