/**
 * utils/format.js
 *
 * Pure utility functions — no React, no side-effects, fully unit-testable.
 * Interview answer: "I keep formatters in utils/ so they can be tested with
 * Jest without mounting any components. Each function has one responsibility."
 *
 * Example tests (Jest):
 *   expect(fmt(1000)).toBe("₹1,000");
 *   expect(parseDate("2026-05-01").getDate()).toBe(1);
 *   expect(genId()).toBeGreaterThan(0);
 */

/**
 * Format a number as Indian-locale currency string.
 * e.g. 45000 → "₹45,000"
 */
export const fmt = (n) => "₹" + Number(n).toLocaleString("en-IN");

/**
 * Parse a YYYY-MM-DD date string in LOCAL time.
 * Problem: new Date("2026-05-01") parses as UTC midnight → shifts date in UTC+offset zones.
 * Fix: append T00:00:00 to force local-time parsing.
 */
export const parseDate = (dateStr) => new Date(`${dateStr}T00:00:00`);

/**
 * Extract year from a transaction's date string (local-time safe).
 */
export const txYear = (tx) => parseDate(tx.date).getFullYear();

/**
 * Extract month (0-indexed) from a transaction's date string (local-time safe).
 */
export const txMonth = (tx) => parseDate(tx.date).getMonth();

/**
 * Generate a collision-resistant numeric ID.
 * Combines timestamp + random suffix.
 * In production: use uuid v4 (`npm install uuid`) for true uniqueness.
 */
export const genId = () => Date.now() + Math.floor(Math.random() * 9999);

/**
 * Single-pass transaction filter + sort.
 * Returns a new sorted array without mutating the input.
 *
 * Why single-pass over chained .filter()?
 * Three .filter() calls create three intermediate arrays — O(3n) allocations.
 * One for-loop with continue is O(n) and a single output allocation.
 * For 10,000+ transactions this is measurably faster.
 */
export const applyFilters = ({ txs, filterCat, filterType, search, sortBy }) => {
  const q = search.trim().toLowerCase();
  const result = [];

  for (const t of txs) {
    if (filterCat  !== "All" && t.category !== filterCat)  continue;
    if (filterType !== "All" && t.type     !== filterType)  continue;
    if (q !== "" && !t.note.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) continue;
    result.push(t);
  }

  return result.sort((a, b) =>
    sortBy === "date"
      ? parseDate(b.date) - parseDate(a.date)
      : b.amount - a.amount
  );
};

/**
 * Compute summary stats from a transaction array.
 * Returns { income, expense, balance, savingsRate, topCategory }.
 *
 * topCategory — the expense category with highest total spend (Feature #7).
 * Returns null if no expenses exist.
 */
export const computeStats = (txs) => {
  const income  = txs.filter(t => t.type === "income" ).reduce((s, t) => s + t.amount, 0);
  const expense = txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : null;

  // Build category totals for top-spender insight
  const catTotals = {};
  for (const t of txs) {
    if (t.type !== "expense") continue;
    catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
  }
  const topCategory = Object.keys(catTotals).length > 0
    ? Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0]  // [name, amount]
    : null;

  return { income, expense, balance, savingsRate, topCategory };
};
