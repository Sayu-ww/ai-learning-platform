export type ToastTone = 'error' | 'success' | 'info';

export interface ToastMessage {
  id: number;
  messageKey: string;
  tone: ToastTone;
  values?: Record<string, string | number>;
}

let messages: ToastMessage[] = [];
let nextId = 0;
const listeners = new Set<() => void>();
const timers = new Map<number, ReturnType<typeof setTimeout>>();

function publish() {
  listeners.forEach((listener) => listener());
}

export function subscribeToasts(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getToastsSnapshot() {
  return messages;
}

export function showToast(
  messageKey: string,
  tone: ToastTone = 'info',
  values?: Record<string, string | number>,
) {
  const toast = { id: ++nextId, messageKey, tone, values };
  messages = [...messages, toast].slice(-4);
  publish();
  timers.set(
    toast.id,
    setTimeout(() => dismissToast(toast.id), 4500),
  );
}

export function dismissToast(id: number) {
  const timer = timers.get(id);
  if (timer) clearTimeout(timer);
  timers.delete(id);
  messages = messages.filter((message) => message.id !== id);
  publish();
}
