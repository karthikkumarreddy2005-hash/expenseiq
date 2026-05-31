/**
 * hooks/useChartJs.js
 *
 * Loads Chart.js and signals readiness via a boolean state value.
 *
 * PRODUCTION NOTE — npm vs CDN:
 * This hook loads Chart.js from a CDN for zero-config portability in the demo.
 *
 * In a real Vite/CRA project you would instead:
 *   npm install chart.js
 * Then in each chart component:
 *   import { Chart, ArcElement, DoughnutController, ... } from 'chart.js';
 *   Chart.register(ArcElement, DoughnutController, Tooltip, Legend);
 *
 * Benefits of npm over CDN:
 *   ✓ Tree-shaking  — only the chart types you register are bundled
 *   ✓ No window.Chart global — importable, testable, mockable in Jest
 *   ✓ TypeScript types included out of the box
 *   ✓ Version pinned in package.json — no surprise CDN updates
 *   ✓ Works offline / in private networks
 *
 * To migrate this hook to npm:
 *   1. npm install chart.js
 *   2. Delete this hook entirely
 *   3. In each chart component: import { Chart } from 'chart.js' and register
 *   4. Remove the chartReady prop from BarChart / DonutChart
 */
import { useState, useEffect } from "react";

const CDN_URL = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js";
const SCRIPT_ID = "chartjs-cdn";

export function useChartJs() {
  // If Chart.js was already loaded (e.g. hot-reload), start ready immediately
  const [chartReady, setChartReady] = useState(!!window.Chart);

  useEffect(() => {
    if (window.Chart) { setChartReady(true); return; }

    // Guard: don't inject a second <script> tag if one is already in-flight
    if (document.getElementById(SCRIPT_ID)) return;

    const script = document.createElement("script");
    script.id  = SCRIPT_ID;
    script.src = CDN_URL;
    script.onload  = () => setChartReady(true);
    script.onerror = () => {
      // Graceful degradation: log + let empty-state UI handle it in components
      console.warn("ExpenseIQ: Chart.js CDN failed to load. Charts will show empty state.");
    };
    document.head.appendChild(script);
  }, []); // Run once on mount — the script tag persists across renders

  return chartReady;
}
