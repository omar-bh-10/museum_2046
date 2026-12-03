import type { Correction, DecisionEntry, Exhibit, Explanation } from '@museum/shared';
const API_URL = 'https://museum-2046-2een.onrender.com';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${url}`, {
    ...init,
    headers: init?.body
      ? { 'Content-Type': 'application/json', ...init.headers }
      : init?.headers,
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Erreur ${res.status}`);
  }

  return res.json() as Promise<T>;
}

const post = <T>(url: string, body: unknown = {}) => request<T>(url, { method: 'POST', body: JSON.stringify(body) });

export const api = {
  search: (params: Record<string, string> = {}) =>
    request<Exhibit[]>(`/api/exhibits/search?${new URLSearchParams({ limit: '50', ...params })}`),
  exhibit: (id: string) => request<Exhibit>(`/api/exhibits/${encodeURIComponent(id)}`),
  vote: (exhibitId: string, voterId: string) => post<{ ok: true }>('/api/votes', { exhibitId, voterId }),
  popular: () => request<Explanation>('/api/popular'),
  corrections: () => request<Correction[]>('/api/corrections'),
  scan: () => post<{ created: number; pending: number }>('/api/corrections/scan'),
  decide: (id: number, decision: DecisionEntry['decision'], by: string, comment?: string) =>
    post<Correction>(`/api/corrections/${id}/decision`, { decision, by, comment }),
  decisions: () => request<DecisionEntry[]>('/api/decisions'),
  assistant: (message: string) =>
    post<{ answer: string; exhibits: { id: string; title: string; year: number | null }[] }>('/api/assistant', { message }),
};
