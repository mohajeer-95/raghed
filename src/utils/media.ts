import {API_BASE_URL} from '../services/api';

// Optional override if you host media elsewhere; fallback to API host in dev.
const REMOTE_ASSET_BASE_URL =
  process.env.EXPO_PUBLIC_ASSET_BASE_URL ||
  API_BASE_URL;

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');
const ensureLeadingSlash = (value: string) => (value.startsWith('/') ? value : `/${value}`);

export const resolveAssetUrl = (path?: string | null) => {
  if (!path) {
    return undefined;
  }

  if (/^https?:\/\//i.test(path) || path.startsWith('file://') || path.startsWith('content://')) {
    return path;
  }

  // Convert /uploads/{type}/{filename} to /api/v1/uploads/{type}/{filename}
  // This uses the API endpoint which works better on Railway
  if (path.startsWith('/uploads/')) {
    const apiBase = trimTrailingSlash(API_BASE_URL);
    // Remove leading /uploads and add /api/v1/uploads
    // /uploads/avatars/file.jpg -> /api/v1/uploads/avatars/file.jpg
    // /uploads/announcements/file.jpg -> /api/v1/uploads/announcements/file.jpg
    const apiPath = path.replace(/^\/uploads\//, '/api/v1/uploads/');
    return `${apiBase}${apiPath}`;
  }

  // Fallback for other paths
  const base = trimTrailingSlash(REMOTE_ASSET_BASE_URL || API_BASE_URL);
  const normalizedPath = ensureLeadingSlash(path);
  return `${base}${normalizedPath}`;
};

