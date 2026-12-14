import { useCallback, useRef, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'fvd-theme';

export function getInitialTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'light';
  if (document.documentElement.getAttribute('data-theme') === 'dark') return 'dark';

  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {}

  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    return 'dark';
  }
  if (saved === 'light') return 'light';

  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    document.documentElement.setAttribute('data-theme', 'dark');
    return 'dark';
  }
  return 'light';
}

export function broadcastThemeToIframes(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.querySelectorAll<HTMLIFrameElement>('iframe').forEach((frame) => {
    try {
      frame.contentWindow?.postMessage({ type: 'fvd-theme', theme }, '*');
    } catch {}
  });
}

interface UseThemeOptions {
  onToggle?: (next: ThemeMode) => void;
}

export function useTheme(options: UseThemeOptions = {}) {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const themeRef = useRef<ThemeMode>(theme);
  themeRef.current = theme;

  const onToggleRef = useRef(options.onToggle);
  onToggleRef.current = options.onToggle;

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = themeRef.current === 'dark' ? 'light' : 'dark';
    themeRef.current = next;
    setTheme(next);

    if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}

    broadcastThemeToIframes(next);
    onToggleRef.current?.(next);
  }, []);

  return { theme, toggleTheme };
}
