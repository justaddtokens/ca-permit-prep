import {
  generateSessionToken,
  hashPassword,
  sha256Hex,
  validatePassword,
  validateUsername,
  verifyPassword,
} from './authCrypto.js';

const SESSION_COOKIE_NAME = 'ca_permit_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MAX_JSON_BODY_BYTES = 4096;

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

function buildSessionCookie(token, isHttps, maxAgeSeconds) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

async function readBoundedJson(request) {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_JSON_BODY_BYTES) {
    return { ok: false, error: 'Request body too large.', status: 413 };
  }
  try {
    const text = await request.text();
    if (text.length > MAX_JSON_BODY_BYTES) {
      return { ok: false, error: 'Request body too large.', status: 413 };
    }
    const data = JSON.parse(text || '{}');
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { ok: false, error: 'Invalid JSON body.', status: 400 };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, error: 'Invalid JSON body.', status: 400 };
  }
}

async function createSession(env, userId) {
  const token = generateSessionToken();
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;

  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
  )
    .bind(tokenHash, userId, now, expiresAt)
    .run();

  return token;
}

async function getAuthenticatedUser(request, env) {
  const cookies = parseCookies(request.headers.get('cookie'));
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;

  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  const row = await env.DB.prepare(
    `SELECT u.id, u.username, u.display_name, s.expires_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`
  )
    .bind(tokenHash, now)
    .first();

  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
  };
}

async function handleRegister(request, env, ctx, isHttps) {
  const body = await readBoundedJson(request);
  if (!body.ok) return jsonResponse({ error: body.error }, body.status);

  const userCheck = validateUsername(body.data.username);
  if (!userCheck.ok) return jsonResponse({ error: userCheck.error }, 400);

  const passCheck = validatePassword(body.data.password);
  if (!passCheck.ok) return jsonResponse({ error: passCheck.error }, 400);

  const displayName = String(body.data.displayName || userCheck.username).trim().slice(0, 40) || userCheck.username;

  const existing = await env.DB.prepare(
    'SELECT id FROM users WHERE username_lower = ?'
  )
    .bind(userCheck.usernameLower)
    .first();

  if (existing) {
    return jsonResponse({ error: 'That username is already taken.' }, 409);
  }

  const userId = crypto.randomUUID();
  const { hashHex, saltHex } = await hashPassword(passCheck.password);
  const now = Date.now();

  await env.DB.prepare(
    `INSERT INTO users (id, username, username_lower, display_name, password_hash, password_salt, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(userId, userCheck.username, userCheck.usernameLower, displayName, hashHex, saltHex, now)
    .run();

  const token = await createSession(env, userId);

  ctx.waitUntil(
    env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now).run()
  );

  console.log(JSON.stringify({ event: 'auth.register', userId }));

  return jsonResponse(
    {
      user: {
        id: userId,
        username: userCheck.username,
        displayName,
      },
    },
    201,
    {
      'Set-Cookie': buildSessionCookie(token, isHttps, Math.floor(SESSION_TTL_MS / 1000)),
    }
  );
}

async function handleLogin(request, env, ctx, isHttps) {
  const body = await readBoundedJson(request);
  if (!body.ok) return jsonResponse({ error: body.error }, body.status);

  const userCheck = validateUsername(body.data.username);
  const password = String(body.data.password || '');
  if (!userCheck.ok || !password) {
    return jsonResponse({ error: 'Invalid username or password.' }, 401);
  }

  const row = await env.DB.prepare(
    'SELECT id, username, display_name, password_hash, password_salt FROM users WHERE username_lower = ?'
  )
    .bind(userCheck.usernameLower)
    .first();

  if (!row) {
    return jsonResponse({ error: 'Invalid username or password.' }, 401);
  }

  const valid = await verifyPassword(password, row.password_hash, row.password_salt);
  if (!valid) {
    return jsonResponse({ error: 'Invalid username or password.' }, 401);
  }

  const token = await createSession(env, row.id);
  const now = Date.now();

  ctx.waitUntil(
    env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now).run()
  );

  console.log(JSON.stringify({ event: 'auth.login', userId: row.id }));

  return jsonResponse(
    {
      user: {
        id: row.id,
        username: row.username,
        displayName: row.display_name,
      },
    },
    200,
    {
      'Set-Cookie': buildSessionCookie(token, isHttps, Math.floor(SESSION_TTL_MS / 1000)),
    }
  );
}

async function handleLogout(request, env, isHttps) {
  const cookies = parseCookies(request.headers.get('cookie'));
  const token = cookies[SESSION_COOKIE_NAME];
  if (token) {
    const tokenHash = await sha256Hex(token);
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
  }

  return jsonResponse(
    { ok: true },
    200,
    {
      'Set-Cookie': buildSessionCookie('', isHttps, 0),
    }
  );
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const isHttps = url.protocol === 'https:';

    if (url.pathname.startsWith('/api/')) {
      try {
        if (!env.DB) {
          return jsonResponse({ error: 'Auth database binding not configured.' }, 503);
        }

        if (url.pathname === '/api/auth/me' && request.method === 'GET') {
          const user = await getAuthenticatedUser(request, env);
          return jsonResponse({ user });
        }

        if (url.pathname === '/api/auth/register' && request.method === 'POST') {
          return await handleRegister(request, env, ctx, isHttps);
        }

        if (url.pathname === '/api/auth/login' && request.method === 'POST') {
          return await handleLogin(request, env, ctx, isHttps);
        }

        if (url.pathname === '/api/auth/logout' && request.method === 'POST') {
          return await handleLogout(request, env, isHttps);
        }

        return jsonResponse({ error: 'Not found.' }, 404);
      } catch (error) {
        console.error(
          JSON.stringify({
            event: 'api.error',
            path: url.pathname,
            method: request.method,
            error: error instanceof Error ? error.message : String(error),
          })
        );
        return jsonResponse({ error: 'Internal server error.' }, 500);
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not found', { status: 404 });
  },
};
