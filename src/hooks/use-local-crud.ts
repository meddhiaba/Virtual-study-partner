"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Map<string, Set<() => void>>();
const cache = new Map<string, { raw: string | null; parsed: unknown }>();

function subscribeKey(key: string, callback: () => void) {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(callback);

  const onStorage = (e: StorageEvent) => {
    if (e.key === key) callback();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    set?.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function notifyKey(key: string) {
  listeners.get(key)?.forEach((cb) => cb());
}

export function usePersistentState<T>(key: string, initialValue: T) {
  const subscribe = useCallback(
    (cb: () => void) => subscribeKey(key, cb),
    [key]
  );

  const getSnapshot = useCallback((): T => {
    try {
      const raw = window.localStorage.getItem(key);
      const cached = cache.get(key);
      if (cached && cached.raw === raw) {
        return cached.parsed as T;
      }
      const parsed = raw !== null ? (JSON.parse(raw) as T) : initialValue;
      cache.set(key, { raw, parsed });
      return parsed;
    } catch {
      return initialValue;
    }
  }, [key, initialValue]);

  const getServerSnapshot = useCallback((): T => initialValue, [initialValue]);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const updateValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const next =
        typeof updater === "function"
          ? (updater as (p: T) => T)(current)
          : updater;
      try {
        const raw = JSON.stringify(next);
        window.localStorage.setItem(key, raw);
        cache.set(key, { raw, parsed: next });
        notifyKey(key);
      } catch {
        // Ignore quota/storage errors
      }
    },
    [key, getSnapshot]
  );

  return [value, updateValue] as const;
}
