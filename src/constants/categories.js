/**
 * constants/categories.js
 *
 * All category metadata lives here.
 * Enterprise upgrade path:
 *   import { Pizza, Car, ... } from 'lucide-react';
 *   export const CAT_ICONS = { Food: Pizza, Transport: Car, ... };
 *   Then in components: const Icon = CAT_ICONS[cat]; <Icon size={18} />
 *   Zero component changes required — only this file changes.
 */
export const CATEGORIES = [
  "Food", "Transport", "Shopping", "Travel", "Health",
  "Freelance", "Salary", "Entertainment", "Utilities", "Other",
];

export const CAT_COLORS = {
  Food:          "#FF6B6B",
  Transport:     "#4ECDC4",
  Shopping:      "#FFE66D",
  Travel:        "#A8E6CF",
  Health:        "#FF8B94",
  Freelance:     "#6C5CE7",
  Salary:        "#00B894",
  Entertainment: "#FD79A8",
  Utilities:     "#74B9FF",
  Other:         "#B2BEC3",
};

export const CAT_ICONS = {
  Food:          "🍕",
  Transport:     "🚗",
  Shopping:      "🛍",
  Travel:        "✈️",
  Health:        "💊",
  Freelance:     "💻",
  Salary:        "💼",
  Entertainment: "🎮",
  Utilities:     "⚡",
  Other:         "📦",
};

export const SEED_DATA = [
  { id: 1, amount: 45000, type: "income",  category: "Salary",    note: "Monthly salary",    date: "2026-05-01" },
  { id: 2, amount: 1200,  type: "expense", category: "Food",      note: "Grocery run",       date: "2026-05-01" },
  { id: 3, amount: 850,   type: "expense", category: "Transport", note: "Uber rides",        date: "2026-05-02" },
  { id: 4, amount: 5000,  type: "income",  category: "Freelance", note: "Logo design gig",   date: "2026-04-28" },
  { id: 5, amount: 2500,  type: "expense", category: "Shopping",  note: "New headphones",    date: "2026-04-27" },
  { id: 6, amount: 600,   type: "expense", category: "Food",      note: "Restaurant dinner", date: "2026-04-26" },
  { id: 7, amount: 3000,  type: "expense", category: "Travel",    note: "Weekend trip",      date: "2026-04-25" },
  { id: 8, amount: 200,   type: "expense", category: "Health",    note: "Pharmacy",          date: "2026-04-24" },
];
