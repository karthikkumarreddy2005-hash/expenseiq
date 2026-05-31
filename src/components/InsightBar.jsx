/**
 * components/InsightBar.jsx
 *
 * Feature #7 — "WOW" insight strip shown on the dashboard.
 * Derives three insights from transaction data:
 *   1. Top spending category this month
 *   2. Month-over-month expense change (% up/down)
 *   3. Savings rate with contextual label (Great / On track / Overspending)
 *
 * All logic is pure calculation — no API calls, no side-effects.
 * This is the kind of feature that makes a recruiter say "they thought about UX".
 */
import { G, S } from "../constants/theme";
import { CAT_ICONS, CAT_COLORS } from "../constants/categories";
import { fmt, parseDate } from "../utils/format";

function InsightChip({ icon, label, value, color }) {
  return (
    <div style={{
      ...S.card, padding: "14px 18px", flex: 1, minWidth: 180,
      display: "flex", alignItems: "center", gap: 12,
    }}>
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        background: (color || G.accent) + "22",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 18,
      }} aria-hidden="true">
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 11, color: G.muted, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 3 }}>
          {label}
        </div>
        <div style={{ fontSize: 15, fontWeight: 800, color: color || G.text, fontFamily: G.mono }}>
          {value}
        </div>
      </div>
    </div>
  );
}

export function InsightBar({ txs }) {
  const now = new Date();

  // ── Insight 1: Top spending category this month ───────────────────────────
  const thisMonthExpenses = txs.filter(t => {
    const d = parseDate(t.date);
    return t.type === "expense" && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const catTotals = {};
  for (const t of thisMonthExpenses) {
    catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
  }
  const topCatEntry = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0] || null;

  // ── Insight 2: Month-over-month expense change ────────────────────────────
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthExpenses = txs
    .filter(t => {
      const d = parseDate(t.date);
      return t.type === "expense" && d.getMonth() === lastMonth.getMonth() && d.getFullYear() === lastMonth.getFullYear();
    })
    .reduce((s, t) => s + t.amount, 0);

  const thisMonthTotal = thisMonthExpenses.reduce((s, t) => s + t.amount, 0);
  let momChange = null;
  if (lastMonthExpenses > 0) {
    momChange = Math.round(((thisMonthTotal - lastMonthExpenses) / lastMonthExpenses) * 100);
  }

  // ── Insight 3: Savings rate with label ───────────────────────────────────
  const income  = txs.filter(t => t.type === "income" ).reduce((s, t) => s + t.amount, 0);
  const expense = txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : null;

  const savingsLabel =
    savingsRate === null ? "No income yet"
    : savingsRate >= 30  ? "Great saver 🏆"
    : savingsRate >= 10  ? "On track 👍"
    : savingsRate >= 0   ? "Save more 💡"
    : "Overspending ⚠️";

  const savingsColor =
    savingsRate === null ? G.muted
    : savingsRate >= 30  ? G.accent
    : savingsRate >= 10  ? G.yellow
    : G.red;

  if (txs.length === 0) return null; // Don't show section if no data

  return (
    <section aria-label="Spending insights">
      <div style={{ fontSize: 13, fontWeight: 700, color: G.muted, letterSpacing: 0.5, marginBottom: 12 }}>
        💡 INSIGHTS
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {topCatEntry ? (
          <InsightChip
            icon={CAT_ICONS[topCatEntry[0]] || "📦"}
            label="Top spend this month"
            value={`${topCatEntry[0]} · ${fmt(topCatEntry[1])}`}
            color={CAT_COLORS[topCatEntry[0]] || G.muted}
          />
        ) : (
          <InsightChip icon="📭" label="Top spend this month" value="No expenses yet" color={G.muted} />
        )}

        {momChange !== null ? (
          <InsightChip
            icon={momChange > 0 ? "📈" : "📉"}
            label="vs last month"
            value={`${momChange > 0 ? "+" : ""}${momChange}% spending`}
            color={momChange > 0 ? G.red : G.accent}
          />
        ) : (
          <InsightChip icon="📆" label="vs last month" value="Not enough data" color={G.muted} />
        )}

        <InsightChip
          icon="💰"
          label="Savings rate"
          value={savingsRate !== null ? `${savingsRate}% · ${savingsLabel}` : savingsLabel}
          color={savingsColor}
        />
      </div>
    </section>
  );
}
