import { getJson } from './http';

export type HomeServiceItem = {
  id: number;
  name: string;
  description: string;
};

export type HomeResponse = {
  services: HomeServiceItem[];
};

export function fetchHome(): Promise<HomeResponse> {
  // Must match backend route: GET /api/home
  return getJson<HomeResponse>('/api/home');
}
