import { useEffect, useRef, useState } from "react";

export function usePersist<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const skip = useRef(true);

  useEffect(() => {
    skip.current = true;
    try {
      const raw = localStorage.getItem(key);
      setValue(raw ? (JSON.parse(raw) as T) : initial);
    } catch {
      setValue(initial);
    }
  }, [key]);

  useEffect(() => {
    if (skip.current) {
      skip.current = false;
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* private mode */
    }
  }, [key, value]);

  return [value, setValue] as const;
}
