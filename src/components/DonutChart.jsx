/**
 * components/DonutChart.jsx
 *
 * Renders a Chart.js doughnut chart showing expense breakdown by category.
 * chartReady is received as a prop (loaded once in App.jsx via useChartJs).
 *
 * NOTE: In a production npm setup, this component would instead:
 *   import { Chart, ArcElement, DoughnutController, Tooltip, Legend } from 'chart.js';
 *   Chart.register(ArcElement, DoughnutController, Tooltip, Legend);
 * And reference Chart directly — no window.Chart, no prop needed.
 */
import { useEffect, useRef, useMemo } from "react";
import { G, S } from "../constants/theme";
import { CAT_COLORS } from "../constants/categories";
import { fmt } from "../utils/format";

export function DonutChart({ txs, chartReady }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  // Build category totals — memoised so chart only re-draws when expense data changes
  const expenseMap = useMemo(() => {
    const map = {};
    txs.filter(t => t.type === "expense")
       .forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return map;
  }, [txs]);

  const hasData = Object.keys(expenseMap).length > 0;

  useEffect(() => {
    if (!chartReady || !window.Chart || !canvasRef.current || !hasData) return;

    const labels = Object.keys(expenseMap);
    const data   = Object.values(expenseMap);
    const colors = labels.map(l => CAT_COLORS[l] || "#888");

    // Destroy previous instance before creating a new one (prevents canvas reuse error)
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; }

    chartRef.current = new window.Chart(canvasRef.current, {
      type: "doughnut",
      data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 0, hoverOffset: 6 }] },
      options: {
        cutout: "72%",
        plugins: {
          legend: {
            position: "right",
            labels: { color: G.text, font: { family: G.font, size: 12 }, boxWidth: 12, padding: 12 },
          },
          tooltip: { callbacks: { label: ctx => ` ${fmt(ctx.parsed)}` } },
        },
        animation: { animateRotate: true, duration: 700 },
      },
    });

    // Cleanup on unmount or before next effect run
    return () => { if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; } };
  }, [expenseMap, chartReady, hasData]);

  return (
    <div style={{ ...S.card, padding: "20px 24px", flex: 1 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: G.muted, marginBottom: 16, letterSpacing: 0.5 }}>
        SPENDING BY CATEGORY
      </div>

      {!hasData ? (
        // Empty state — shown when no expense data exists
        <div style={S.emptyChart}>
          <span style={{ fontSize: 28 }} aria-hidden="true">📭</span>
          <span>No expense data yet</span>
        </div>
      ) : (
        <>
          <canvas
            ref={canvasRef}
            height={180}
            role="img"
            aria-label="Donut chart showing spending by category"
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
