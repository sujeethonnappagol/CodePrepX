import { api } from './api';

let activeUserId: string | null = localStorage.getItem('codeprepx:last-user-id');
const prefix = 'codeprepx:pending-progress:';

export function setActiveUserId(id: string | null) { activeUserId = id; if (id) localStorage.setItem('codeprepx:last-user-id', id); else localStorage.removeItem('codeprepx:last-user-id'); window.dispatchEvent(new Event('codeprepx-user-changed')); }

function queueKey() { return activeUserId ? prefix + activeUserId : null; }
function scopedKey(key: string) { return 'codeprepx:user:' + (activeUserId || 'guest') + ':' + key; }
export function loadUserValue(key: string, fallback: string) { return localStorage.getItem(scopedKey(key)) ?? fallback; }
export function saveUserValue(key: string, value: string) { localStorage.setItem(scopedKey(key), value); }
function readQueue(key: string) { try { return JSON.parse(localStorage.getItem(key) || '[]') as Array<{ slug: string; payload: Record<string, unknown> }>; } catch { return []; } }

export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export async function saveProgress(slug: string, payload: Record<string, unknown>) {
  const key = queueKey();
  const requestPayload = payload.status === 'solved' && !payload.date ? { ...payload, date: localDateKey() } : payload;
  if (payload.status === 'solved') {
    const completed = JSON.parse(loadUserValue('completed', '[]')) as string[];
    if (!completed.includes(slug)) completed.push(slug);
    saveUserValue('completed', JSON.stringify(completed));
    const today = localDateKey();
    const activity = JSON.parse(loadUserValue('practiceActivity', '[]')) as string[];
    if (!activity.includes(today)) activity.push(today);
    saveUserValue('practiceActivity', JSON.stringify(activity));
    window.dispatchEvent(new Event('codeprepx-progress'));
  }
  if (navigator.onLine) {
    try { await api.put('/progress/' + slug, requestPayload); return 'saved' as const; }
    catch (error: any) { if (error.response || !key) throw error; }
  } else if (!key) {
    throw new Error('Sign in once while online before using offline progress.');
  }
  if (!key) throw new Error('Sign in once while online before using offline progress.');
  const queue = readQueue(key);
  queue.push({ slug, payload: requestPayload });
  localStorage.setItem(key, JSON.stringify(queue));
  window.dispatchEvent(new Event('codeprepx-offline-queued'));
  return 'queued' as const;
}

export async function syncPendingProgress() {
  const key = queueKey();
  if (!key || !navigator.onLine) return;
  const queue = readQueue(key);
  let completed = 0;
  for (const item of queue) {
    try { await api.put('/progress/' + item.slug, item.payload); completed++; }
    catch { break; }
  }
  if (completed) localStorage.setItem(key, JSON.stringify(queue.slice(completed)));
  if (!queue.slice(completed).length) localStorage.removeItem(key);
  if (completed) window.dispatchEvent(new Event('codeprepx-progress-synced'));
}

export function pendingProgressCount() {
  const key = queueKey();
  return key ? readQueue(key).length : 0;
}
