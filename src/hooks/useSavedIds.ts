import { useCallback, useRef, useState } from 'react';

const SAVED_STORAGE_KEY = 'fvd-saved';

function readInitialSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

interface UseSavedIdsOptions {
  onToggle?: (id: string, saved: boolean) => void;
}

export function useSavedIds(options: UseSavedIdsOptions = {}) {
  const [savedIds, setSavedIds] = useState<string[]>(readInitialSavedIds);
  const savedIdsRef = useRef<string[]>(savedIds);
  savedIdsRef.current = savedIds;

  const onToggleRef = useRef(options.onToggle);
  onToggleRef.current = options.onToggle;

  const toggleSave = useCallback((id: string) => {
    const prev = savedIdsRef.current;
    const exists = prev.includes(id);
    const next = exists ? prev.filter((x) => x !== id) : [...prev, id];

    savedIdsRef.current = next;
    setSavedIds(next);

    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
    } catch {}

    onToggleRef.current?.(id, !exists);
  }, []);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  return { savedIds, isSaved, toggleSave };
}
