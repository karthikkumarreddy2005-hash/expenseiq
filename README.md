# ExpenseIQ — Smart Expense Tracker

> Full-Stack Web Application · React + Vite · Chart.js · localStorage (API-ready)

---

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

---

## 📁 Project Structure

```
src/
├── constants/
│   ├── theme.js          # Design tokens (colors, shared styles)
│   └── categories.js     # Category list, icons, colors, seed data
├── hooks/
│   ├── useChartJs.js     # Loads Chart.js from CDN, signals readiness
│   ├── useToastQueue.js  # Queue-based toast notifications
│   └── useLocalStorage.js# Generic persisted-state hook (drop-in API swap)
├── utils/
│   └── format.js         # Pure functions: fmt, parseDate, applyFilters, computeStats
├── components/
│   ├── StatCard.jsx      # Summary metric card
│   ├── InsightBar.jsx    # 💡 Smart insights strip (top category, MoM change, savings)
│   ├── BarChart.jsx      # Monthly income vs expense bar chart
│   ├── DonutChart.jsx    # Category breakdown donut chart
│   ├── TxRow.jsx         # Single transaction row (edit + delete)
│   ├── AddModal.jsx      # Add / Edit modal with full focus trap
│   ├── ToastQueue.jsx    # Stacked toast notifications
│   └── Skeleton.jsx      # Pulsing loading placeholders
├── App.jsx               # Root: layout + state orchestration only
└── main.jsx              # React entry point
```

---

## ✅ Features

| Feature | Status |
|---|---|
| Add / Edit / Delete transactions | ✅ |
| Income & expense tracking | ✅ |
| Category filter + search + sort | ✅ |
| Balance, savings rate, totals | ✅ |
| Monthly bar chart | ✅ |
| Category donut chart | ✅ |
| 💡 Smart insights (top spend, MoM %, savings label) | ✅ |
| Persistent storage (localStorage) | ✅ |
| Skeleton loaders | ✅ |
| Toast queue (stacked, no overlaps) | ✅ |
| Full keyboard accessibility (WCAG 2.1 AA) | ✅ |
| Modal focus trap (Tab cycle) | ✅ |

---

## 🌐 Deploy to Vercel (2 minutes)

```bash
# 1. Push to GitHub
git init && git add . && git commit -m "init"
git remote add origin https://github.com/YOUR_USERNAME/expenseiq.git
git push -u origin main

# 2. Go to vercel.com → Import Project → select repo
# 3. Framework: Vite (auto-detected) → Deploy
```

Live URL ready in ~90 seconds.

---

## 🔌 Backend Upgrade Path

Current: localStorage  
Next: Node.js + Express + MongoDB

### API Contract (drop-in replacement)

```
GET    /api/transactions       → { data: Transaction[] }
POST   /api/transactions       → { data: Transaction }
PATCH  /api/transactions/:id   → { data: Transaction }
DELETE /api/transactions/:id   → { success: true }
```

**Zero frontend changes needed** — swap `useLocalStorage` for React Query hooks:

```js
// hooks/useTransactions.js (future)
import { useQuery, useMutation } from '@tanstack/react-query';

export const useTxs    = () => useQuery(['txs'], () => fetch('/api/transactions').then(r => r.json()));
export const useAddTx  = () => useMutation(tx  => fetch('/api/transactions', { method: 'POST',   body: JSON.stringify(tx)  }));
export const useEditTx = () => useMutation(tx  => fetch(`/api/transactions/${tx.id}`, { method: 'PATCH',  body: JSON.stringify(tx)  }));
export const useDelTx  = () => useMutation(id  => fetch(`/api/transactions/${id}`,    { method: 'DELETE' }));
```

---

## 📦 Production Upgrades (Chart.js)

Currently uses CDN for portability. For production:

```bash
npm install chart.js
```

Then in each chart component:
```js
import { Chart, BarElement, BarController, CategoryScale,
         LinearScale, Tooltip, Legend } from 'chart.js';
Chart.register(BarElement, BarController, CategoryScale, LinearScale, Tooltip, Legend);
```

Benefits: tree-shaking, typed imports, no `window.Chart` global, Jest-testable.

---

## 🧠 Interview Talking Points

**"Why one file vs multiple files?"**  
> "I split into components/, hooks/, utils/, and constants/ so each unit has a single responsibility and can be tested in isolation. utils/format.js has zero React imports — pure Jest tests work with no setup."

**"How would you scale filtering?"**  
> "applyFilters() uses a single for-loop with early-continue — O(n) vs O(3n) for chained .filter() calls. For 100k+ rows I'd add server-side pagination to the GET /api/transactions endpoint."

**"How would you add auth?"**  
> "Wrap App in a ProtectedRoute component that checks a JWT in localStorage. The backend adds an auth middleware to all /api routes. useLocalStorage keys become user-scoped: expenseiq_txs_{userId}."

**"Why localStorage and not a DB?"**  
> "localStorage is the right scope for a demo — zero infrastructure, instant setup. The useLocalStorage hook is a drop-in that can be swapped for React Query + fetch() with no App.jsx changes."
