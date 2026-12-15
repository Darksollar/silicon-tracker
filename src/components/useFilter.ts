import { createContext, useContext, useLayoutEffect, useState } from 'react';

export const ShareContext = createContext<{
  incoming: URLSearchParams | null;
  filters: Map<string, string>;
  invalid: () => void;
} | null>(null);

export function useFilter<T>(name: string, fallback: T, valid: (value: T) => boolean,
  resolve: (value: T) => T = value => value) {
  const key = 'silicon.inquiry.' + name;
  const share = useContext(ShareContext);
  const [initial] = useState(() => {
    try {
      const raw = share?.incoming ? share.incoming.get(name) : sessionStorage.getItem(key);
      const value = JSON.parse(raw ?? 'null');
      if (valid(value)) return { value: value as T, invalid: false };
    } catch { /* Malformed URL or unavailable browser storage. */ }
    return { value: fallback, invalid: !!share?.incoming };
  });
  const [selection, setSelection] = useState(initial.value);
  const encoded = JSON.stringify(resolve(selection));
  useLayoutEffect(() => {
    if (initial.invalid) share?.invalid();
    share?.filters.set(name, encoded);
    if (!share?.incoming) {
      try { sessionStorage.setItem(key, JSON.stringify(selection)); }
      catch { /* Continue with in-memory filters when storage is blocked. */ }
    }
    return () => { share?.filters.delete(name); };
  }, [initial, key, name, share, encoded, selection]);
  return [selection, setSelection] as const;
}
