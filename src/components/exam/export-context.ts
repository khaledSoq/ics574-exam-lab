import { createContext, useContext } from "react";

/**
 * True while the papers are rendered off screen to build the answers file.
 * Interactive parts then render plain marked-up text: saved answers, model answers, drawings.
 */
export const ExportContext = createContext(false);

export function useExporting() {
  return useContext(ExportContext);
}

/** Read a saved value straight from this browser's storage. */
export function readSaved<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
