const rawBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();

const resolved =
  rawBase && rawBase.length > 0
    ? rawBase
    : import.meta.env.PROD
      ? '/api'
      : 'http://localhost:5000/api';

export const API_BASE = resolved.replace(/\/+$/, '');
