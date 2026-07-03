export const ACCESS_TOKEN_KEY = 'visioncare_access_token';
export const REFRESH_TOKEN_KEY = 'visioncare_refresh_token';

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setSession(accessToken: string, refreshToken: string) {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearSession() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function hasSession(): boolean {
  return Boolean(getAccessToken());
}

export function getSafeRedirectPath(value: string | null | undefined, fallback = '/'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return fallback;
  }
  return value;
}

export function buildLoginUrl(redirectTo: string) {
  const redirect = encodeURIComponent(getSafeRedirectPath(redirectTo, '/'));
  return `/login?redirect=${redirect}`;
}

export function buildRegisterUrl(redirectTo: string) {
  const redirect = encodeURIComponent(getSafeRedirectPath(redirectTo, '/'));
  return `/register?redirect=${redirect}`;
}
