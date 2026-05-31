/**
 * constants/theme.js
 * Single source of truth for design tokens.
 * In production: swap G values here → whole app re-themes.
 * Could be driven by a ThemeContext for dark/light toggle.
 */
export const G = {
  bg:        "#0D0F14",
  panel:     "#13161E",
  card:      "#1A1E2A",
  border:    "#252A38",
  accent:    "#7EE8A2",
  accentDim: "rgba(126,232,162,0.12)",
  red:       "#FF6B6B",
  redDim:    "rgba(255,107,107,0.12)",
  yellow:    "#FFE66D",
  text:      "#EDF0F7",
  muted:     "#6B7280",
  font:      "'Syne', sans-serif",
  mono:      "'DM Mono', monospace",
};

/**
 * Shared style-object library.
 * Keeps component JSX clean. In production: migrate to CSS Modules or Tailwind.
 * Interview answer: "I extracted shared styles into S.* to avoid repeating
 * identical objects across components. The next step is CSS Modules for
 * proper scoping and DevTools class names."
 */
export const S = {
  card:      { background: G.card,  border: `1px solid ${G.border}`, borderRadius: 16 },
  panelCard: { background: G.panel, border: `1px solid ${G.border}`, borderRadius: 20 },
  fieldBase: {
    width: "100%", padding: "11px 14px", background: G.bg,
    border: `1px solid ${G.border}`, borderRadius: 10,
    fontSize: 14, color: G.text, fontFamily: G.font,
  },
  labelSm: {
    display: "block", fontSize: 11, fontWeight: 600, color: G.muted,
    letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 5,
  },
  srOnly: {
    position: "absolute", width: 1, height: 1,
    overflow: "hidden", clip: "rect(0,0,0,0)",
  },
  filterSelect: {
    padding: "9px 14px", background: G.bg, border: `1px solid ${G.border}`,
    borderRadius: 10, fontSize: 13, color: G.text, fontFamily: G.font,
  },
  emptyChart: {
    height: 180, display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", gap: 8,
    color: G.muted, fontSize: 13,
  },
};

export const CSS_RULES = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${G.bg}; color: ${G.text}; font-family: ${G.font}; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: ${G.panel}; }
  ::-webkit-scrollbar-thumb { background: ${G.border}; border-radius: 2px; }
  input, select { outline: none; border: none; background: none; color: ${G.text}; font-family: ${G.font}; }
  button { cursor: pointer; border: none; background: none; font-family: ${G.font}; }
  @keyframes slideIn  { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes toastOut { 0%{opacity:1;transform:translateY(0);} 100%{opacity:0;transform:translateY(8px);} }
  @keyframes skPulse  { 0%,100%{opacity:.35} 50%{opacity:.7} }
  .tx-row { animation: slideIn 0.25s ease; }
  .toast  { animation: fadeIn 0.2s ease, toastOut 0.3s ease 2.7s forwards; }
`;
