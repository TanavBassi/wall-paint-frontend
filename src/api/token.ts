import { useSyncExternalStore } from 'react';

const KEY = 'wall-paint-token';
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

/** The login token. "Remember me" keeps it after the browser closes. */
export const getToken = (): string | null =>
  sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY);

export function saveToken(token: string, remember: boolean) {
  sessionStorage.removeItem(KEY);
  localStorage.removeItem(KEY);
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
  notify();
}

export function clearToken() {
  sessionStorage.removeItem(KEY);
  localStorage.removeItem(KEY);
  notify();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Redraws a component when somebody logs in or out. */
export const useToken = () => useSyncExternalStore(subscribe, getToken);

// Another tab logged in or out: start again, so no data of the old user stays on screen.
window.addEventListener('storage', (event) => {
  if (event.key === KEY && !sessionStorage.getItem(KEY))
    window.location.reload();
});
