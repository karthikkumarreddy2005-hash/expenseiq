/**
 * components/Skeleton.jsx
 *
 * Pulsing skeleton loaders — shown while data hydrates from localStorage (or an API).
 * Reduces perceived load time and prevents layout shift.
 *
 * SkeletonRow  — placeholder for a TxRow
 * SkeletonCard — placeholder for a StatCard
 */
import { G, S } from "../constants/theme";

const pulse = { animation: "skPulse 1.4s ease infinite" };
const pulseDelay = (d) => ({ ...pulse, animationDelay: `${d}s` });
const block = (w, h, r = 6, extra = {}) => ({
  width: w, height: h, borderRadius: r,
  background: G.border, ...extra,
});

export function SkeletonRow() {
  return (
    <div
      aria-hidden="true"
      style={{
        display: "flex", alignItems: "center", gap: 14,
        padding: "14px 24px", borderBottom: `1px solid ${G.border}`,
      }}
    >
      <div style={{ ...block(40, 40, 10), flexShrink: 0, ...pulse }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ ...block("55%", 12), ...pulse }} />
        <div style={{ ...block("30%", 10), ...pulseDelay(0.2) }} />
      </div>
      <div style={{ ...block(70, 14), ...pulseDelay(0.1) }} />
      <div style={{ ...block(30, 30, 8), ...pulseDelay(0.15) }} />
      <div style={{ ...block(30, 30, 8), ...pulseDelay(0.2) }} />
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div style={{ ...S.card, padding: "20px 24px", flex: 1, minWidth: 160 }}>
      <div style={{ ...block("40%", 10), marginBottom: 12, ...pulse }} />
      <div style={{ ...block("70%", 22), ...pulseDelay(0.15) }} />
    </div>
  );
}
