/**
 * hooks/useToastQueue.js
 *
 * Queue-based notification system.
 * Multiple simultaneous errors stack vertically — no overlapping.
 *
 * Usage:
 *   const { toasts, pushToast } = useToastQueue();
 *   pushToast("Storage full", "error");    // red
 *   pushToast("Data loaded", "warn");      // yellow
 *   pushToast("Saved!", "success");        // green
 *
 * Each toast auto-removes after TOAST_DURATION ms.
 * Renders via <ToastQueue toasts={toasts} /> in App.jsx.
 */
import { useState, useCallback } from "react";
import { genId } from "../utils/format";

const TOAST_DURATION = 3000; // ms

export function useToastQueue() {
  const [toasts, setToasts] = useState([]); // [{ id, message, type }]

  const pushToast = useCallback((message, type = "error") => {
    const id = genId();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts(prev => prev.filter(t => t.id !== id)),
      TOAST_DURATION
    );
  }, []);

  /**
   * Optionally: call dismissToast(id) to remove a toast immediately.
   * Useful if you add an X button to each toast item.
   */
  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return { toasts, pushToast, dismissToast };
}
