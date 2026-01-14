import { getJson } from './http';

export type SessionLog = {
  time: string;
  ipAddress: string;
  sessionID: string;
};

export type AbuseLog = {
  abuse_country: string;
  abuse_score: number;
};

export type SecurityResponse = {
  sessionLogs: SessionLog[];
  abuseLogs: AbuseLog[];
};

export function fetchSecurity(): Promise<SecurityResponse> {
  // Must match backend route: GET /api/security
  return getJson<SecurityResponse>('/api/security');
}
