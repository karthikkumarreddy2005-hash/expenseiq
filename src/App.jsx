/**
 * App.jsx — ExpenseIQ root component
 *
 * Responsibilities (only orchestration — no business logic here):
 *   • Inject global CSS + Google Font once on mount
 *   • Load Chart.js via useChartJs()
 *   • Persist transactions via useLocalStorage()
 *   • Manage UI state: active tab, modal, delete confirm, filters
 *   • Compose layout from imported components
 *
 * Interview answer on architecture:
 *   "App.jsx is intentionally thin. Business logic lives in utils/format.js
 *   (pure functions, unit-testable), data logic in hooks/, and UI in components/.
 *   If we added React Query for server state, we'd swap useLocalStorage with
 *   a useQuery/useMutation pair — zero component changes needed."
 *
 * Backend upgrade path:
 *   REST API contract (Node + Express + MongoDB):
 *     GET    /api/transactions          → { data: Transaction[] }
 *     POST   /api/transactions          → { data: Transaction }
 *     PATCH  /api/transactions/:id      → { data: Transaction }
 *     DELETE /api/transactions/:id      → { success: true }
 *   Replace useLocalStorage with React Query hooks pointing to these routes.
 *   Transaction shape already matches — no frontend schema changes needed.
 */

import { useState, useEffect, useCallback, useMemo } from "react";

// ── Constants ─────────────────────────────────────────────────────────────────
import { G, S, CSS_RULES } from "./constants/theme";
import { CATEGORIES, SEED_DATA } from "./constants/categories";

// ── Hooks ─────────────────────────────────────────────────────────────────────
import { useChartJs }      from "./hooks/useChartJs";
import { useToastQueue }   from "./hooks/useToastQueue";
import { useLocalStorage } from "./hooks/useLocalStorage";

// ── Utils ─────────────────────────────────────────────────────────────────────
import { fmt, genId, applyFilters } from "./utils/format";

// ── Components ────────────────────────────────────────────────────────────────
import { StatCard }    from "./components/StatCard";
import { InsightBar }  from "./components/InsightBar";
import { DonutChart }  from "./components/DonutChart";
import { BarChart }    from "./components/BarChart";
import { TxRow }       from "./components/TxRow";
import { AddModal }    from "./components/AddModal";
import { ToastQueue }  from "./components/ToastQueue";
import { SkeletonRow, SkeletonCard } from "./components/Skeleton";

// ─────────────────────────────────────────────────────────────────────────────
export default function App() {

  // ── Global CSS + Font (injected once, cleaned up on unmount) ───────────────
  useEffect(() => {
    if (!document.getElementById("expenseiq-font")) {
      const link = Object.assign(document.createElement("link"), {
        id:   "expenseiq-font",
        rel:  "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap",
      });
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    const style = Object.assign(document.createElement("style"), {
      id:          "expenseiq-styles",
      textContent: CSS_RULES,
    });
    document.head.appendChild(style);
    return () => {
      const el = document.getElementById("expenseiq-styles");
      if (el) document.head.removeChild(el);
    };
  }, []);

  // ── Hooks ──────────────────────────────────────────────────────────────────
  const chartReady               = useChartJs();
  const { toasts, pushToast, dismissToast } = useToastQueue();
  const [txs, setTxs, storageError]         = useLocalStorage("expenseiq_txs", SEED_DATA);

  // Surface storage errors as toasts
  useEffect(() => {
    if (storageError) pushToast(storageError.message, storageError.type);
  }, [storageError]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── UI State ───────────────────────────────────────────────────────────────
  const [activeTab,  setActiveTab]  = useState("dashboard");
  const [showModal,  setShowModal]  = useState(false);
  const [editTx,     setEditTx]     = useState(null);
  const [deleteId,   setDeleteId]   = useState(null);
  const [filterCat,  setFilterCat]  = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [sortBy,     setSortBy]     = useState("date");
  const [search,     setSearch]     = useState("");

  // ── Derived Data (memoised) ────────────────────────────────────────────────
  const income  = useMemo(() => txs.filter(t => t.type === "income" ).reduce((s, t) => s + t.amount, 0), [txs]);
  const expense = useMemo(() => txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [txs]);
  const balance = income - expense;
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : null;

  const filtered = useMemo(
    () => applyFilters({ txs, filterCat, filterType, search, sortBy }),
    [txs, filterCat, filterType, search, sortBy]
  );

  // ── Transaction Handlers ───────────────────────────────────────────────────
  const addTx    = useCallback((tx) => setTxs(prev => [tx, ...prev]), [setTxs]);
  const editTxFn = useCallback((updated) => setTxs(prev => prev.map(t => t.id === updated.id ? updated : t)), [setTxs]);
  const deleteTx = useCallback((id)  => { setTxs(prev => prev.filter(t => t.id !== id)); setDeleteId(null); }, [setTxs]);

  const openEdit   = useCallback((tx) => { setEditTx(tx);   setShowModal(true);  }, []);
  const closeModal = useCallback(()    => { setEditTx(null); setShowModal(false); }, []);

  // ── Loading State (null = hydrating) ──────────────────────────────────────
  if (txs === null) {
    return (
      <div style={{ minHeight: "100vh", background: G.bg, paddingBottom: 60 }}>
        <header style={{ background: G.panel, borderBottom: `1px solid ${G.border}`, height: 62 }} />
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px", display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
          </div>
          <div style={{ ...S.card, overflow: "hidden" }}>
            {[1, 2, 3, 4, 5].map(i => <SkeletonRow key={i} />)}
          </div>
        </div>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: G.bg, paddingBottom: 60 }}>

      {/* ── Header ── */}
      <header style={{
        background: G.panel, borderBottom: `1px solid ${G.border}`,
        padding: "0 28px", display: "flex", alignItems: "center", gap: 20,
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ padding: "18px 0", display: "flex", alignItems: "center", gap: 10 }}>
          <div aria-hidden="true" style={{
            width: 32, height: 32, borderRadius: 8, background: G.accent,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, fontWeight: 800, color: "#000",
          }}>₹</div>
          <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: -0.5 }}>ExpenseIQ</span>
        </div>

        <nav aria-label="Main navigation" style={{ display: "flex", gap: 4, marginLeft: 16 }}>
          {["dashboard", "transactions"].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              aria-current={activeTab === tab ? "page" : undefined}
              style={{
                padding: "6px 16px", borderRadius: 8, fontWeight: 700, fontSize: 13,
                background: activeTab === tab ? G.accentDim : "transparent",
                color:      activeTab === tab ? G.accent    : G.muted,
                border:    `1px solid ${activeTab === tab ? G.accent + "44" : "transparent"}`,
                transition: "all .15s", textTransform: "capitalize",
              }}
            >
              {tab}
            </button>
          ))}
        </nav>

        <button
          onClick={() => { setEditTx(null); setShowModal(true); }}
          aria-label="Add new transaction"
          style={{
            marginLeft: "auto", display: "flex", alignItems: "center", gap: 8,
            padding: "9px 18px", borderRadius: 10, background: G.accent,
            color: "#000", fontWeight: 800, fontSize: 13,
            boxShadow: `0 0 20px ${G.accent}40`,
          }}
        >
          <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>+</span>
          Add Transaction
        </button>
      </header>

      {/* ── Main ── */}
      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>

        {/* ── DASHBOARD ── */}
        {activeTab === "dashboard" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Stats row */}
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <StatCard
                label="Balance" value={fmt(balance)}
                color={balance >= 0 ? G.accent : G.red}
                sub={balance >= 0 ? "You're in the green 🎉" : "Spending exceeds income"}
              />
              <StatCard
                label="Total Income" value={fmt(income)} color={G.accent}
                sub={`${txs.filter(t => t.type === "income").length} transactions`}
              />
              <StatCard
                label="Total Expenses" value={fmt(expense)} color={G.red}
                sub={`${txs.filter(t => t.type === "expense").length} transactions`}
              />
              <StatCard
                label="Savings Rate"
                value={savingsRate !== null ? `${savingsRate}%` : "—"}
                color={G.yellow} sub="of income saved"
              />
            </div>

            {/* Feature #7 — Insight strip */}
            <InsightBar txs={txs} />

            {/* Charts row */}
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <BarChart   txs={txs} chartReady={chartReady} />
              <DonutChart txs={txs} chartReady={chartReady} />
            </div>

            {/* Recent transactions */}
            <section aria-label="Recent transactions" style={{ ...S.card, overflow: "hidden" }}>
              <div style={{
                padding: "18px 24px", borderBottom: `1px solid ${G.border}`,
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <h2 style={{ fontWeight: 700, fontSize: 14, color: G.muted, letterSpacing: 0.5 }}>
                  RECENT TRANSACTIONS
                </h2>
                <button onClick={() => setActiveTab("transactions")} style={{ fontSize: 12, color: G.accent, fontWeight: 600 }}>
                  View All →
                </button>
              </div>
              {txs.length === 0
                ? <div style={{ padding: 40, textAlign: "center", color: G.muted }}>No transactions yet — add one!</div>
                : txs.slice(0, 5).map(tx => (
                    <TxRow key={tx.id} tx={tx} onDelete={setDeleteId} onEdit={openEdit} />
                  ))
              }
            </section>
          </div>
        )}

        {/* ── TRANSACTIONS ── */}
        {activeTab === "transactions" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Filter bar */}
            <div style={{ ...S.card, padding: "16px 20px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <label htmlFor="tx-search" style={S.srOnly}>Search transactions</label>
              <input
                id="tx-search" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="🔍  Search transactions…"
                style={{
                  flex: 1, minWidth: 180, padding: "9px 14px", background: G.bg,
                  border: `1px solid ${G.border}`, borderRadius: 10,
                  fontSize: 13, color: G.text, fontFamily: G.font,
                }}
              />

              <label htmlFor="filter-type" style={S.srOnly}>Filter by type</label>
              <select id="filter-type" value={filterType} onChange={e => setFilterType(e.target.value)} style={S.filterSelect}>
                <option value="All">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              <label htmlFor="filter-cat" style={S.srOnly}>Filter by category</label>
              <select id="filter-cat" value={filterCat} onChange={e => setFilterCat(e.target.value)} style={S.filterSelect}>
                <option value="All">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              <label htmlFor="sort-by" style={S.srOnly}>Sort by</label>
              <select id="sort-by" value={sortBy} onChange={e => setSortBy(e.target.value)} style={S.filterSelect}>
                <option value="date">Sort: Date</option>
                <option value="amount">Sort: Amount</option>
              </select>

              <div style={{ color: G.muted, fontSize: 12, marginLeft: "auto" }}>
                {filtered.length} result{filtered.length !== 1 ? "s" : ""}
              </div>
            </div>

            {/* Transaction list */}
            <section aria-label="Transaction list" style={{ ...S.card, overflow: "hidden" }}>
              {filtered.length === 0
                ? <div style={{ padding: 40, textAlign: "center", color: G.muted }}>No transactions match your filters</div>
                : filtered.map(tx => <TxRow key={tx.id} tx={tx} onDelete={setDeleteId} onEdit={openEdit} />)
              }
            </section>
          </div>
        )}
      </main>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <AddModal
          onAdd={addTx}
          onEdit={editTxFn}
          onClose={closeModal}
          existing={editTx}
        />
      )}

      {/* ── Delete Confirmation ── */}
      {deleteId !== null && (
        <div
          role="alertdialog" aria-modal="true" aria-labelledby="del-title" aria-describedby="del-desc"
          onClick={() => setDeleteId(null)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,.72)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ ...S.panelCard, padding: 28, width: 340, textAlign: "center", animation: "slideIn .2s ease" }}
          >
            <div aria-hidden="true" style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
            <h2 id="del-title" style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Delete Transaction?</h2>
            <p  id="del-desc"  style={{ color: G.muted, fontSize: 14, marginBottom: 24 }}>This action cannot be undone.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => setDeleteId(null)}
                style={{ flex: 1, padding: 11, borderRadius: 10, fontWeight: 600, background: G.card, color: G.text, border: `1px solid ${G.border}` }}
              >Cancel</button>
              <button
                onClick={() => deleteTx(deleteId)}
                style={{ flex: 1, padding: 11, borderRadius: 10, background: G.red, color: "#fff", fontWeight: 700 }}
              >Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast Queue ── */}
      <ToastQueue toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
