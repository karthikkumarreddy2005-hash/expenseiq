/**
 * components/AddModal.jsx
 *
 * Handles both Add and Edit modes depending on whether `existing` prop is set.
 *
 * Accessibility (WCAG 2.1 AA):
 *   ✓ role="dialog" + aria-modal + aria-labelledby
 *   ✓ Focus moves to first field on mount
 *   ✓ Escape key closes
 *   ✓ Tab / Shift+Tab trapped inside the dialog — user cannot Tab outside
 *   ✓ role="alert" on validation errors
 *   ✓ aria-pressed on type toggle buttons
 *   ✓ All inputs have associated <label>
 */
import { useState, useEffect, useRef } from "react";
import { G, S } from "../constants/theme";
import { CATEGORIES, CAT_ICONS } from "../constants/categories";
import { genId } from "../utils/format";

/** Returns all currently visible focusable elements inside `container`. */
function getFocusable(container) {
  return Array.from(container.querySelectorAll(
    'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter(el => el.offsetParent !== null);
}

export function AddModal({ onAdd, onEdit, onClose, existing }) {
  const isEdit    = !!existing;
  const dialogRef = useRef(null);
  const firstRef  = useRef(null);

  const [form, setForm] = useState(
    existing
      ? { ...existing, amount: String(existing.amount) }
      : {
          amount:   "",
          type:     "expense",
          category: "Food",
          note:     "",
          date:     new Date().toISOString().split("T")[0],
        }
  );
  const [err, setErr] = useState("");

  // Move focus to first input on mount
  useEffect(() => { firstRef.current?.focus(); }, []);

  // Focus trap: Escape closes; Tab/Shift+Tab stay inside dialog
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab")   return;

      const focusable = getFocusable(dialogRef.current);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last  = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handle = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErr(""); };

  const submit = () => {
    const amount = Number(form.amount);
    if (!form.amount || isNaN(amount) || amount <= 0) { setErr("Enter a valid positive amount."); return; }
    if (form.note.trim() === "")                       { setErr("Add a short note.");              return; }

    if (isEdit) {
      onEdit({ ...form, amount });
    } else {
      onAdd({ ...form, amount, id: genId() });
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,.72)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1000, backdropFilter: "blur(4px)",
      }}
    >
      <div
        ref={dialogRef}
        onClick={e => e.stopPropagation()}
        style={{ ...S.panelCard, padding: "28px 28px 24px", width: 400, animation: "slideIn .2s ease" }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 id="modal-title" style={{ fontSize: 20, fontWeight: 800 }}>
            {isEdit ? "Edit Transaction" : "New Transaction"}
          </h2>
          <button onClick={onClose} aria-label="Close dialog" style={{ color: G.muted, fontSize: 20, lineHeight: 1 }}>
            ✕
          </button>
        </div>

        {/* Type toggle — enabled in both add AND edit mode */}
        <div role="group" aria-label="Transaction type" style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {["expense", "income"].map(t => (
            <button
              key={t}
              onClick={() => handle("type", t)}
              aria-pressed={form.type === t}
              style={{
                flex: 1, padding: "10px", borderRadius: 10, fontWeight: 700, fontSize: 13,
                background: form.type === t ? (t === "income" ? G.accent : G.red) : G.card,
                color:      form.type === t ? "#000" : G.muted,
                border:    `1px solid ${form.type === t ? "transparent" : G.border}`,
                transition: "all .15s",
              }}
            >
              {t === "income" ? "↑ Income" : "↓ Expense"}
            </button>
          ))}
        </div>

        {/* Fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label htmlFor="tx-amount" style={S.labelSm}>Amount (₹)</label>
            <input
              id="tx-amount" ref={firstRef}
              type="number" min="1" placeholder="e.g. 500"
              value={form.amount}
              onChange={e => handle("amount", e.target.value)}
              style={S.fieldBase}
            />
          </div>
          <div>
            <label htmlFor="tx-category" style={S.labelSm}>Category</label>
            <select
              id="tx-category"
              value={form.category}
              onChange={e => handle("category", e.target.value)}
              style={S.fieldBase}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="tx-note" style={S.labelSm}>Note / Description</label>
            <input
              id="tx-note" type="text" placeholder="e.g. Lunch with team"
              value={form.note}
              onChange={e => handle("note", e.target.value)}
              style={S.fieldBase}
            />
          </div>
          <div>
            <label htmlFor="tx-date" style={S.labelSm}>Date</label>
            <input
              id="tx-date" type="date"
              value={form.date}
              onChange={e => handle("date", e.target.value)}
              style={S.fieldBase}
            />
          </div>
        </div>

        {err && (
          <div role="alert" style={{ color: G.red, fontSize: 12, marginTop: 10 }}>⚠ {err}</div>
        )}

        <button
          onClick={submit}
          style={{
            width: "100%", marginTop: 20, padding: "13px",
            background: form.type === "income" ? G.accent : G.red,
            color: "#000", borderRadius: 12, fontWeight: 800, fontSize: 15,
          }}
        >
          {isEdit ? "Save Changes" : `Add ${form.type === "income" ? "Income" : "Expense"}`}
        </button>
      </div>
    </div>
  );
}
