export interface ServiceErrorRecord {
  id: string;
  service: 'api' | 'database' | 'execution' | 'aiTutor';
  message: string;
  code?: string;
  timestamp: string;
}

const MAX_ERRORS = 40;
const recentErrors: ServiceErrorRecord[] = [];
const startedAtMs = Date.now();

export function recordServiceError(
  service: ServiceErrorRecord['service'],
  message: string,
  code?: string
) {
  recentErrors.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    service,
    message: message.slice(0, 240),
    code,
    timestamp: new Date().toISOString(),
  });
  if (recentErrors.length > MAX_ERRORS) {
    recentErrors.length = MAX_ERRORS;
  }
}

export function getRecentServiceErrors(): ServiceErrorRecord[] {
  return [...recentErrors];
}

export function getApiUptimeSeconds(): number {
  return Math.floor((Date.now() - startedAtMs) / 1000);
}
