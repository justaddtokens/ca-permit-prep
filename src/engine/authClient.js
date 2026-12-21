async function requestJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error('Could not reach the auth server. Check your connection or continue as Guest.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (response.status === 404) {
      throw new Error('Auth API is unavailable in standalone Vite mode. Run via Cloudflare Workers (`npx wrangler dev`) or continue as Guest.');
    }
    throw new Error('Unexpected response from auth server.');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Authentication request failed.');
  }
  return data;
}

export async function fetchCurrentUser() {
  try {
    const data = await requestJson('/api/auth/me', { method: 'GET' });
    return { user: data.user || null, apiAvailable: true };
  } catch {
    return { user: null, apiAvailable: false };
  }
}

export async function registerUser({ username, displayName, password }) {
  const data = await requestJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, displayName, password }),
  });
  return data.user;
}

export async function loginUser({ username, password }) {
  const data = await requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  return data.user;
}

export async function logoutUser() {
  try {
    await requestJson('/api/auth/logout', { method: 'POST', body: '{}' });
  } catch {
    // Clear client session state even if offline
  }
}
