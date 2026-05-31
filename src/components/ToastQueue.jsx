/**
 * components/ToastQueue.jsx
 *
 * Renders the active toast queue — toasts stack bottom-up, never overlap.
 * Driven by useToastQueue() hook in App.jsx.
 *
 * Toast types:
 *   "error"   → red background
 *   "warn"    → yellow background
 *   "success" → green background
 */
import { G } from "../constants/theme";

const TYPE_COLOR = {
  error:   G.red,
  warn:    G.yellow,
  success: G.accent,
};

export function ToastQueue({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="assertive"
      aria-atomic="false"
      style={{
        position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)",
        display: "flex", flexDirection: "column", gap: 8,
        alignItems: "center", zIndex: 2000,
      }}
    >
      {toasts.map(t => {
        const bg = TYPE_COLOR[t.type] || G.red;
        return (
          <div
            key={t.id}
            role="alert"
            className="toast"
            style={{
              background: bg, color: "#000",
              padding: "12px 20px 12px 16px", borderRadius: 12,
              fontWeight: 700, fontSize: 13,
              boxShadow: `0 4px 20px ${bg}66`,
              display: "flex", alignItems: "center", gap: 10,
              whiteSpace: "nowrap",
            }}
          >
            <span>{t.message}</span>
            {/* Optional dismiss button — users can X out early */}
            {onDismiss && (
              <button
                onClick={() => onDismiss(t.id)}
                aria-label="Dismiss notification"
                style={{ color: "#000", opacity: 0.5, fontSize: 14, lineHeight: 1, marginLeft: 4 }}
              >
                ✕
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
