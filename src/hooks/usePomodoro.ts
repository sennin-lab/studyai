import { useCallback, useEffect, useRef, useState } from 'react';

export function usePomodoro(
  defaultFocus = 25,
  breakMin = 5,
  onFocusComplete?: (minutes: number) => void,
) {
  const [focusMin, setFocusMin] = useState(defaultFocus);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [remaining, setRemaining] = useState(defaultFocus * 60);
  const [running, setRunning] = useState(false);

  const completeRef = useRef(onFocusComplete);
  completeRef.current = onFocusComplete;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running || remaining > 0) return;
    if (mode === 'focus') {
      completeRef.current?.(focusMin);
      setMode('break');
      setRemaining(breakMin * 60);
    } else {
      setMode('focus');
      setRemaining(focusMin * 60);
    }
    setRunning(false);
  }, [remaining, running, mode, focusMin, breakMin]);

  const configure = useCallback((minutes: number) => {
    setFocusMin(minutes);
    setMode('focus');
    setRemaining(minutes * 60);
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    setMode('focus');
    setRemaining(focusMin * 60);
    setRunning(false);
  }, [focusMin]);

  const total = (mode === 'focus' ? focusMin : breakMin) * 60;

  return {
    mode,
    remaining,
    running,
    focusMin,
    progress: 1 - remaining / total,
    start: () => setRunning(true),
    pause: () => setRunning(false),
    reset,
    configure,
  };
}
