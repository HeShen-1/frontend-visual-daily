import { useCallback, useEffect, useRef, useState } from 'react';

export function useToastCopy() {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setToastMsg(null);
    }, 2200);
  }, []);

  const copyPrompt = useCallback(
    async (text: string | undefined, key: string) => {
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(key);
        showToast('✓ 已复制 AI Prompt Recipe 到剪贴板');
        if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => {
          copyTimerRef.current = null;
          setCopiedId((cur) => (cur === key ? null : cur));
        }, 1800);
      } catch {
        window.prompt('请手动复制 Prompt：', text);
      }
    },
    [showToast]
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  return { toastMsg, showToast, copiedId, copyPrompt };
}
