import { SupportRequest } from '@/lib/types';
import { getSupportRequests, saveSupportRequests } from './storage';

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createSupportRequest(payload: Omit<SupportRequest, 'id' | 'status'>): SupportRequest {
  const current = getSupportRequests();
  const next: SupportRequest = {
    ...payload,
    id: createId('support'),
    status: 'pending'
  };
  saveSupportRequests([next, ...current]);
  return next;
}
