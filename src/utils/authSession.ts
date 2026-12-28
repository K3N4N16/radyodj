export interface AuthStatusInfo {
  authMode: 'env' | 'local_setup';
  setupRequired: boolean;
  authenticated: boolean;
  username: string | null;
  configuredUsernameHint?: string;
}

// Keep active Bearer token strictly in JS runtime memory (never localStorage or sessionStorage)
let memoryBearerToken: string | null = null;
let memoryUsername: string | null = null;
let memoryAuthMode: 'env' | 'local_setup' = 'local_setup';
let unauthorizedHandler: (() => void) | null = null;

export function setAuthSession(params: {
  token: string;
  username: string;
  authMode?: 'env' | 'local_setup';
}): void {
  memoryBearerToken = params.token;
  memoryUsername = params.username;
  if (params.authMode) {
    memoryAuthMode = params.authMode;
  }
}

export function clearAuthSession(): void {
  memoryBearerToken = null;
  memoryUsername = null;
}

export function getAuthSessionInfo(): {
  token: string | null;
  username: string | null;
  authMode: 'env' | 'local_setup';
} {
  return {
    token: memoryBearerToken,
    username: memoryUsername,
    authMode: memoryAuthMode,
  };
}

export function installAuthFetchInterceptor(onUnauthorized: () => void): void {
  unauthorizedHandler = onUnauthorized;
}

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const rawUrl =
    typeof input === 'string'
      ? input
      : input instanceof URL
      ? input.toString()
      : input.url;

  const isSameOriginApi =
    rawUrl.startsWith('/api/') ||
    (typeof window !== 'undefined' && rawUrl.startsWith(`${window.location.origin}/api/`));

  if (!isSameOriginApi) {
    return window.fetch(input, init);
  }

  const headers = new Headers(
    init?.headers || (input instanceof Request ? input.headers : undefined)
  );

  if (memoryBearerToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${memoryBearerToken}`);
  }

  const response = await window.fetch(input, {
    ...init,
    credentials: 'include',
    headers,
  });

  // Only log the admin out when the server's requireAdminAuth middleware explicitly rejected the session
  const isAdminSessionRejection =
    response.status === 401 && response.headers.get('X-Studio-Auth-Error') === '1';

  if (isAdminSessionRejection) {
    clearAuthSession();
    unauthorizedHandler?.();
  }

  return response;
}
