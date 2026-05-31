/**
 * components/StatCard.jsx
 * Displays a single summary metric (balance, income, expense, savings rate).
 */
import { G, S } from "../constants/theme";

export function StatCard({ label, value, color, sub }) {
  return (
    <div
      role="region"
      aria-label={label}
      style={{ ...S.card, padding: "20px 24px", flex: 1, minWidth: 160 }}
    >
      <div style={{ fontSize: 11, color: G.muted, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color, fontFamily: G.mono, letterSpacing: -1 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 12, color: G.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}
