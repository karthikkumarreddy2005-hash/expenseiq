/**
 * components/TxRow.jsx
 *
 * Renders one transaction row in any list.
 * Accepts onEdit and onDelete callbacks — fully controlled from parent.
 */
import { useState } from "react";
import { G } from "../constants/theme";
import { CAT_ICONS, CAT_COLORS } from "../constants/categories";
import { fmt } from "../utils/format";

export function TxRow({ tx, onDelete, onEdit }) {
  const [hovered,    setHovered]    = useState(false);
  const [delHovered, setDelHovered] = useState(false);
  const [edHovered,  setEdHovered]  = useState(false);

  const amtColor = tx.type === "income" ? G.accent : G.red;

  return (
    <div
      className="tx-row"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", gap: 14,
        padding: "14px 24px", borderBottom: `1px solid ${G.border}`,
        background: hovered ? G.border + "44" : "transparent",
        transition: "background .15s",
      }}
    >
      {/* Category icon */}
      <div
        aria-hidden="true"
        style={{
          width: 40, height: 40, borderRadius: 10, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, background: (CAT_COLORS[tx.category] || "#888") + "22",
        }}
      >
        {CAT_ICONS[tx.category] || "📦"}
      </div>

      {/* Note + meta */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {tx.note}
        </div>
        <div style={{ fontSize: 12, color: G.muted, marginTop: 2, display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{
            padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600,
            background: (CAT_COLORS[tx.category] || "#888") + "22",
            color: CAT_COLORS[tx.category] || "#888",
          }}>
            {tx.category}
          </span>
          <span>{tx.date}</span>
        </div>
      </div>

      {/* Amount */}
      <div style={{ fontFamily: G.mono, fontWeight: 700, fontSize: 15, color: amtColor, flexShrink: 0 }}>
        {tx.type === "income" ? "+" : "−"}{fmt(tx.amount)}
      </div>

      {/* Edit button */}
      <button
        onClick={() => onEdit(tx)}
        aria-label={`Edit: ${tx.note}`}
        onMouseEnter={() => setEdHovered(true)}
        onMouseLeave={() => setEdHovered(false)}
        style={{
          width: 30, height: 30, borderRadius: 8, fontSize: 13, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: edHovered ? G.accentDim : "transparent",
          color:      edHovered ? G.accent    : G.muted,
          transition: "all .15s",
        }}
      >
        ✎
      </button>

      {/* Delete button */}
      <button
        onClick={() => onDelete(tx.id)}
        aria-label={`Delete: ${tx.note}`}
        onMouseEnter={() => setDelHovered(true)}
        onMouseLeave={() => setDelHovered(false)}
        style={{
          width: 30, height: 30, borderRadius: 8, fontSize: 14, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: delHovered ? G.redDim : "transparent",
          color:      delHovered ? G.red    : G.muted,
          transition: "all .15s",
        }}
      >
        ✕
      </button>
    </div>
  );
}
