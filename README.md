# Cash-Flow Ledger

**Industry-grade fintech lending platform** that replaces FICO with Machine Learning on transaction data to score small businesses and route them to the best financial product.

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────┐
│                    React Frontend                     │
│  Vite + TypeScript + Tailwind v4                      │
│  ┌────────┐  ┌───────────┐  ┌──────────────────┐     │
│  │ Landing │  │ Business  │  │  Lender Admin    │     │
│  │  + Demo │  │ Dashboard │  │  Pipeline/Audit  │     │
│  └────────┘  └───────────┘  └──────────────────┘     │
├──────────────────────────────────────────────────────┤
│              Service Layer (TypeScript)               │
│  ┌──────────┐ ┌────────────┐ ┌──────────────────┐    │
│  │ ML Engine│ │  Routing   │ │  AppStorage      │    │
│  │ (scoring)│ │  Engine    │ │  (Supabase/Local) │    │
│  └──────────┘ └────────────┘ └──────────────────┘    │
├──────────────────────────────────────────────────────┤
│                    Data Layer                         │
│  ┌──────────────┐  ┌────────────┐  ┌────────────┐   │
│  │   Supabase   │  │ Edge Func  │  │  Python ML │   │
│  │ Postgres+RLS │  │ ml-score   │  │  Pipeline  │   │
│  └──────────────┘  └────────────┘  └────────────┘   │
└──────────────────────────────────────────────────────┘
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open http://localhost:5173
```

The app runs fully self-contained with seeded demo data and localStorage persistence. No Supabase keys required for demo mode.

### Quick Demo Accounts (click in login modal)

| Account | Email | Role | Category |
|---------|-------|------|----------|
| SaaSify Cloud Inc. | founders@saasifycloud.com | business | subscription |
| Apex Metalworks LLC | billing@apexmetals.com | business | b2b_supplier |
| Artisan Coffee Roasters | hello@artisancoffee.co | business | retail |
| Metro Express Logistics | driver@metroexpress.io | business | gig_worker |
| Underwriting Team | capital.admin@cashflowledger.com | lender_admin | — |

---

## Database Schema & RLS

Apply the schema to a Supabase project:

```bash
# Apply to Supabase via SQL editor or CLI
cat supabase/schema.sql | supabase db push
```

### Tables

| Table | Purpose |
|-------|---------|
| `profiles` | User accounts with role (business/lender_admin), business name, category |
| `transactions` | Historical bank/POS transactions per business |
| `score_history` | ML score snapshots with full factor decomposition (JSONB) |
| `routing_decisions` | Product routing results with matched lenders and status |
| `documents` | Supabase Storage references for uploaded invoices |
| `audit_log` | Immutable trail of admin underwriting actions with mandatory reasons |

### Row Level Security

- **Business users**: read/write only their own records across all tables
- **Lender admins**: read all records; write only to `routing_decisions` and `audit_log`
- Helper function `is_lender_admin()` used in all admin policies

---

## ML Scoring Pipeline

### Python Model Training

```bash
python ml/train_and_score.py
```

Generates synthetic transaction datasets across 4 verticals and computes feature-engineered scores using a Random Forest model approach.

### Feature Weights

| Factor | Weight | Signal |
|--------|--------|--------|
| Revenue Consistency | 30% | Coefficient of variation of monthly inflows |
| Revenue Trend | 25% | Growth rate from first to last observed month |
| Balance Stability | 25% | Net cashflow and total revenue thresholds |
| Category Signal | 20% | Vertical-specific indicators (see below) |

### Category Signals

| Category | Key Signal |
|----------|-----------|
| Subscription | Recurring deposit count and consistency |
| B2B Supplier | Pending invoice presence and receivable pipeline |
| Retail | POS daily settlement frequency |
| Gig Worker | Recurring bill payment consistency |

### Score → Product Routing (First-Match)

```
1. subscription + score >= 75 → Revenue-Based Financing
2. b2b_supplier + pending invoice → Invoice Factoring (90% advance)
3. retail + score >= 65 → Cash-Flow Term Loan
4. gig_worker → Community Marketplace
5. fallback → Community Marketplace (1–2 matched lenders)
```

Marketplace uses **"better fit"** language, never rejection.

---

## Edge Functions

### `supabase/functions/ml-score/index.ts`

Deno-based Supabase Edge Function that:
1. Fetches transactions for a business from Postgres
2. Computes all 4 ML features server-side
3. Writes score to `score_history`
4. Returns score + factor breakdown

Deploy: `supabase functions deploy ml-score`

---

## Auth & Security

- Email/password signup, login, forgot password, password change, logout, delete account
- Business is the **default and only public signup role**
- Admin accounts created by invite/manual assignment only (never exposed publicly)
- Protected route guards redirect unauthenticated users
- RLS enforces data isolation at the database level

---

## Design System

| Token | Value | Usage |
|-------|-------|-------|
| Background | `#12172A` | Primary dark terminal surface |
| Gold | `#C9A227` / `#E4C766` hover | Primary accent, CTAs, branding |
| Positive | `#3FA796` | Success states, inflows, credit builder |
| Marketplace | `#8B78C9` | Marketplace routing, community lenders |
| Risk | `#B23A48` | Decline, outflows, errors |
| Text Primary | `#EDEAE0` | Body text, headings |
| Text Secondary | `#9EA3C4` | Labels, metadata |

| Font | Family | Usage |
|------|--------|-------|
| Headings | Fraunces (serif) | All h1–h4 headings |
| Body | Inter (sans-serif) | Paragraphs, UI labels |
| Data | JetBrains Mono | ALL numbers, amounts, dates, timestamps, badges |

Flat surfaces, hairline `1px` borders, no gradients/shadows, generous whitespace.

---

## Production Migration Plan

### Replace Mock Integrations

| Mock | Production Replacement | Files |
|------|----------------------|-------|
| Simulated Plaid bank link | Plaid Link SDK + token exchange | `OnboardingView.tsx` |
| localStorage persistence | Supabase Postgres + RLS | `storage.ts` |
| Mock credit bureau sync | Experian/Equifax/TransUnion APIs | `BusinessDashboard.tsx` |
| Seeded lender matching | Real lender marketplace API | `routingEngine.ts` |
| Client-side ML scoring | Supabase Edge Function (`ml-score`) | `mlEngine.ts` → Edge Function |

### Steps

1. **Supabase Setup**: Create project, apply `supabase/schema.sql`, configure RLS
2. **Environment Variables**: Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`
3. **Deploy Edge Functions**: `supabase functions deploy ml-score`
4. **Plaid Integration**: Replace mock bank connection with Plaid Link SDK
5. **Credit Bureau APIs**: Integrate Experian/Equifax/TransUnion reporting endpoints
6. **Lender Marketplace**: Connect to institutional lending partner APIs
7. **Storage**: Enable Supabase Storage bucket for invoice document uploads

---

## Tech Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4
- **Build**: Vite 8
- **Icons**: Lucide React
- **Backend**: Supabase (Auth, Postgres, Storage, RLS, Edge Functions)
- **ML Pipeline**: Python (scikit-learn compatible feature engineering)
- **Deployment**: Vercel / Netlify (frontend) + Supabase (backend)

## License

Proprietary — Cash-Flow Ledger Inc.
