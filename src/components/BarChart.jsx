/**
 * components/BarChart.jsx
 *
 * Renders a Chart.js bar chart showing monthly income vs expenses
 * for the past 6 months (always relative to today — no hardcoded year).
 */
import { useEffect, useRef, useMemo } from "react";
import { G, S } from "../constants/theme";
import { txYear, txMonth } from "../utils/format";

export function BarChart({ txs, chartReady }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  // Build monthly buckets — memoised; recalculates only when txs changes
  const { monthLabels, incomes, expenses, hasData } = useMemo(() => {
    const now    = new Date();
    const labels = [], inc = [], exp = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(d.toLocaleString("default", { month: "short" }));

      inc.push(
        txs
          .filter(t => t.type === "income" && txYear(t) === d.getFullYear() && txMonth(t) === d.getMonth())
          .reduce((s, t) => s + t.amount, 0)
      );
      exp.push(
        txs
          .filter(t => t.type === "expense" && txYear(t) === d.getFullYear() && txMonth(t) === d.getMonth())
          .reduce((s, t) => s + t.amount, 0)
      );
    }

    return {
      monthLabels: labels,
      incomes:     inc,
      expenses:    exp,
      hasData:     [...inc, ...exp].some(v => v > 0),
    };
  }, [txs]);

  useEffect(() => {
    if (!chartReady || !window.Chart || !canvasRef.current || !hasData) return;
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; }

    chartRef.current = new window.Chart(canvasRef.current, {
      type: "bar",
      data: {
        labels: monthLabels,
        datasets: [
          { label: "Income",   data: incomes,   backgroundColor: G.accent + "CC", borderRadius: 6 },
          { label: "Expenses", data: expenses,  backgroundColor: G.red    + "CC", borderRadius: 6 },
        ],
      },
      options: {
        plugins: {
          legend: { labels: { color: G.text, font: { family: G.font, size: 12 }, boxWidth: 12 } },
        },
        scales: {
          x: { grid: { color: G.border }, ticks: { color: G.muted } },
          y: {
            grid: { color: G.border },
            ticks: { color: G.muted, callback: v => v >= 1000 ? `₹${v / 1000}k` : `₹${v}` },
          },
        },
        animation: { duration: 700 },
      },
    });

    return () => { if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; } };
  }, [monthLabels, incomes, expenses, chartReady, hasData]);

  return (
    <div style={{ ...S.card, padding: "20px 24px", flex: 1.4 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: G.muted, marginBottom: 16, letterSpacing: 0.5 }}>
        MONTHLY OVERVIEW
      </div>

      {!hasData ? (
        <div style={S.emptyChart}>
          <span style={{ fontSize: 28 }} aria-hidden="true">📊</span>
          <span>Add transactions to see your monthly overview</span>
        </div>
      ) : (
        <>
          <canvas
            ref={canvasRef}
            height={180}
            role="img"
            aria-label="Bar chart — monthly income vs expenses"
          />
          {!chartReady && (
            <div style={{ color: G.muted, fontSize: 12, textAlign: "center", paddingTop: 8 }}>
              Loading chart…
            </div>
          )}
        </>
      )}
    </div>
  );
}
