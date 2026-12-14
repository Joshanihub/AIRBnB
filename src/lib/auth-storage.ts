/**
 * Get the current JWT access token for Authorization headers
 */
export const getAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;

  // Check for admin token first (admin routes)
  const adminToken = localStorage.getItem('admin_token');
  if (adminToken) return adminToken;

  // Check for regular JWT token
  const token = localStorage.getItem('bnb_token');
  return token;
};

export const clearLegacyAuthStorage = () => {
  if (typeof window === 'undefined') return;

  // NOTE: admin_token is intentionally NOT cleared here.
  // It is set by /admin/login on successful auth and must only be
  // removed on an explicit logout (see clearAllAuthStorage below).
  // Clearing it on a 401 interceptor would break the admin layout gate.
  localStorage.removeItem('bnb_token');
  localStorage.removeItem('bnb_refresh_token');
  localStorage.removeItem('bnb_recognized_user');
  localStorage.removeItem('supabase_access_token');
  document.cookie = 'bnb_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
};

/** Call this only on explicit logout — clears everything including admin session. */
export const clearAllAuthStorage = () => {
  if (typeof window === 'undefined') return;

  localStorage.removeItem('bnb_token');
  localStorage.removeItem('bnb_refresh_token');
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_user');
  localStorage.removeItem('bnb_user');
  localStorage.removeItem('bnb_recognized_user');
  localStorage.removeItem('supabase_access_token');
  document.cookie = 'bnb_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
};

export const persistUserCompatibilityState = (token: string, user: unknown) => {
  if (typeof window === 'undefined') return;

  localStorage.setItem('bnb_token', token);
  localStorage.setItem('bnb_user', JSON.stringify(user));
  document.cookie = `bnb_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=lax`;
};
