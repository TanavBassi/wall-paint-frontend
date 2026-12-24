import { useSyncExternalStore } from 'react';

export interface Toast {
  id: number;
  tone: 'success' | 'error';
  text: string;
}

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function set(next: Toast[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

export const dismissToast = (id: number) =>
  set(toasts.filter((t) => t.id !== id));

function show(tone: Toast['tone'], text: string) {
  const id = nextId++;
  // The same message twice is shown once.
  set([...toasts.filter((t) => t.text !== text), { id, tone, text }]);
  setTimeout(() => dismissToast(id), tone === 'error' ? 8000 : 4000);
}

/** Small messages in the corner: toast.success('Saved'). */
export const toast = {
  success: (text: string) => show('success', text),
  error: (text: string) => show('error', text),
};

export const useToasts = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    () => toasts,
  );
