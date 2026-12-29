# PatchBro Admin Console — Operations, Finance & Governance Platform

Enterprise-grade administration, financial ledger, and real-time operations command center for **PatchBro** — the on-demand skilled labor and construction trade marketplace.

---

## Table of Contents

1. [System Architecture & Stack](#system-architecture--stack)
2. [Quickstart & Local Development](#quickstart--local-development)
3. [Environment Configuration](#environment-configuration)
4. [Folder & Directory Conventions](#folder--directory-conventions)
5. [How to Add a New Feature Module](#how-to-add-a-new-feature-module)
6. [Security, RLS Policies & RPC Mutator Guidelines](#security-rls-policies--rpc-mutator-guidelines)
7. [Comprehensive Permission Gates Audit Checklist](#comprehensive-permission-gates-audit-checklist)
8. [Real-time Subscriptions & Command Palette (⌘K)](#real-time-subscriptions--command-palette-k)
9. [Data Export Standard (CSV, JSON, PDF)](#data-export-standard-csv-json-pdf)
10. [Production Deployment Guide (Vercel + Supabase)](#production-deployment-guide-vercel--supabase)

---

## 1. System Architecture & Stack

| Layer | Technology | Key Capabilities |
|---|---|---|
| **Framework** | React 18 + Vite | Fast HMR, optimized tree-shaking, SPA architecture |
| **Routing** | React Router DOM v6 | Code-split routes, lazy chunking, individual error boundaries |
| **Styling** | TailwindCSS + Vanilla CSS Tokens | Sleek Dark-Ops glassmorphism, responsive down to 375px mobile |
| **Server State** | TanStack Query (React Query) v5 | Aggressive caching, optimistic updates, background refetch |
| **Client State** | Zustand | Persisted auth sessions, UI layout states, operational counters |
| **Database & Auth** | Supabase (PostgreSQL 15) | Realtime CDC websockets, Row Level Security (RLS), ACID RPCs |
| **Typography** | Inter + JetBrains Mono | High legibility for financial figures and ledger timestamps |
| **Iconography** | Lucide React | Clean, scalable visual language |

---

## 2. Quickstart & Local Development

### Prerequisites
- Node.js `18.x` or `20.x` LTS
- npm `9.x` or higher

### Installation & Startup

```bash
# 1. Clone the repository
git clone <repo-url>
cd "patchbro admin"

# 2. Install all dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Start Vite development server
npm run dev
```

The application runs by default at `http://localhost:3000` (or `http://localhost:3001` if port 3000 is occupied).

### Running Production Build Verification

```bash
npm run build
npm run preview
```

---

## 3. Environment Configuration

Create a `.env` file at the project root based on `.env.example`:

```ini
# Supabase Project API URL
VITE_SUPABASE_URL=https://your-project.supabase.co

# Supabase Public Anon Key (Found in Project Settings -> API)
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...

# Application Title
VITE_APP_TITLE="Patch Bro Admin"

# Mock Data Fallback (Set true for offline development or empty tables)
VITE_USE_MOCK_FALLBACK=true
```

> **Note on Mock Fallback**: When `VITE_USE_MOCK_FALLBACK=true`, the platform seamlessly falls back to realistic seed data whenever Supabase database tables are unpopulated or unreachable, allowing offline development and staging tests.

---

## 4. Folder & Directory Conventions

```
patchbro-admin/
├── public/                     # Static public assets
├── src/
│   ├── app/                    # Core application wiring
│   │   ├── App.jsx             # Root React component & query providers
│   │   └── router.jsx          # Declarative routing table + Error Boundaries
│   ├── components/             # Reusable UI library
│   │   ├── common/             # CommandPalette (⌘K), CurrencyDisplay, Badges
│   │   ├── data/               # DataTable (multi-shimmer skeleton, card view)
│   │   ├── layout/             # AppShell, Topbar, Sidebar, Navigation
│   │   └── ui/                 # Avatar, Button, Modal, Skeleton, StatusChip
│   ├── features/               # Domain-driven feature modules
│   │   ├── admins/             # Admin team CRUD, role assignment, permissions
│   │   ├── audit-logs/         # SOC2 tamper-proof audit trail, diff inspector
│   │   ├── badges/             # Worker gamification badge definition & awards
│   │   ├── categories/         # Trade taxonomy, skills matrix, tier fees
│   │   ├── dashboard/          # Operations executive overview & metrics
│   │   ├── disputes/           # Evidence review, mediation, dispute resolution
│   │   ├── employers/          # Employer KYC, job history, contact records
│   │   ├── invitations/        # Dispatch logs, acceptance rates, match ranking
│   │   ├── jobs/               # Lifecycle management, cancellation overrides
│   │   ├── jobsheets/          # Clock-in/out geolocation, evidence verification
│   │   ├── notifications/      # Targeted push broadcasts & Edge Function trigger
│   │   ├── payments/           # Financial transactions, gateway sync, reconciliation
│   │   ├── reports/            # Operational & accounting report builder, print/PDF
│   │   ├── reviews/            # Moderation, star rating distribution, report flags
│   │   ├── settings/           # Platform config, matching weights, city gates
│   │   ├── verifications/      # Aadhaar / PAN / Trade license KYC approvals
│   │   ├── wallets/            # Balance ledger, overdraft watchlist, lock/unlock
│   │   └── withdrawals/        # 48h holding queue, bulk bank/RazorpayX approvals
│   ├── hooks/                  # Global hooks (useMarketplaceRealtime, etc.)
│   ├── lib/                    # Core utilities, Supabase client, formatters
│   │   ├── constants.js        # Statuses, roles, holding periods, routes
│   │   ├── exports.js          # RFC 4180 CSV with BOM, JSON, and PDF print helpers
│   │   ├── formatters.js       # INR currency (₹), Indian dates, phone formats
│   │   ├── permissions.js      # Granular permission checks (hasPermission, isSuperAdmin)
│   │   └── supabase.js         # Supabase client singleton & connection tester
│   ├── services/               # API clients, Supabase RPC invocations, and mocks
│   ├── store/                  # Zustand stores (useAuthStore, useUIStore)
│   └── utils/                  # Tailwind cn() merge utility
├── vercel.json                 # Vercel SPA routing rewrite rules
└── package.json
```

---

## 5. How to Add a New Feature Module

Follow this standardized 6-step checklist when introducing a new feature (e.g., `features/promotions`):

### Step 1: Create Domain Directory Structure
```
src/features/promotions/
├── components/          # Module-specific widgets, cards, modals
│   └── PromoCodeModal.jsx
├── hooks/               # TanStack query hooks (usePromotions, useCreatePromotion)
│   └── usePromotions.js
├── pages/               # Routed views
│   └── PromotionsPage.jsx
└── index.js             # Public module export
```

### Step 2: Define Service Layer & Supabase Queries
In `src/services/marketplaceService.js` or `src/services/api/promotionsApi.js`:
- Create data fetchers using `supabase.from('promotions').select('*')`.
- Ensure write actions invoke database RPCs (e.g. `supabase.rpc('admin_create_promotion', payload)`).
- Provide deterministic mock data fallbacks for local development when tables are unpopulated.

### Step 3: Implement TanStack Query Hooks
In `features/promotions/hooks/usePromotions.js`:
```javascript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { promotionsService } from "@/services/promotionsService";
import { toast } from "sonner";

export function usePromotions() {
  return useQuery({
    queryKey: ["promotions"],
    queryFn: () => promotionsService.getAll(),
  });
}
```

### Step 4: Build Routed Page with Loading Skeletons
In `features/promotions/pages/PromotionsPage.jsx`:
- Use `<DataTable isLoading={isLoading} ... />` so multi-row shimmers automatically replace generic spinners.
- Provide custom `emptyIcon`, `emptyTitle`, `emptyDescription`, and `emptyAction`.
- Wrap action triggers in `<ConfirmDialog>` with mandatory justification notes.

### Step 5: Declare Route with Boundary & Permission Gate
In `src/app/router.jsx`:
```javascript
// 1. Lazy load the new page
const PromotionsPage = lazy(() =>
  import("@/features/promotions").then((m) => ({ default: m.PromotionsPage }))
);

// 2. Add route inside AppShell children with RouteErrorBoundary & ProtectedRoute
{
  path: "promotions",
  element: (
    <RouteErrorBoundary routeName="Promotions">
      <ProtectedRoute requiredPermission="MANAGE_PROMOTIONS">
        <PromotionsPage />
      </ProtectedRoute>
    </RouteErrorBoundary>
  ),
}
```

### Step 6: Register in Navigation & Command Palette
- Add navigation entry in `src/components/layout/Sidebar.jsx` under the appropriate group.
- Add searchable item in `src/components/common/CommandPalette.jsx` so users can instantly navigate via `⌘K`.

---

## 6. Security, RLS Policies & RPC Mutator Guidelines

### Row Level Security (RLS) Rules
1. **Never compute balances or approve payouts via raw client `UPDATE` queries.**
   - All balance-altering transactions and state transitions must be executed through PostgreSQL stored procedures (`SECURITY DEFINER` RPCs).
2. **Audit Trail Logging**:
   - Every administrative RPC must insert an immutable row into `admin_audit_logs` capturing:
     - `admin_id` & `admin_email`
     - `action` (e.g., `WITHDRAWAL_APPROVE`, `WALLET_BLOCK`)
     - `target_type` & `target_id`
     - `before_state` & `after_state` (JSONB)
     - `reason` (mandatory administrator justification)
     - `ip_address` & `timestamp`
3. **Database RLS Policies**:
   ```sql
   -- Example: Admin Read Policy
   CREATE POLICY "Allow authenticated admins read-all"
   ON public.wallets FOR SELECT
   TO authenticated
   USING (EXISTS (
     SELECT 1 FROM public.admin_users
     WHERE admin_users.id = auth.uid() AND admin_users.is_active = true
   ));
   ```

---

## 7. Comprehensive Permission Gates Audit Checklist

The PatchBro Admin console enforces a defense-in-depth security model:
1. **Route-Level Gates**: Handled by `<ProtectedRoute>` which checks permissions before rendering the route.
2. **Action-Level Gates**: Handled by conditional button rendering, disabled states, and `<ConfirmDialog>` confirmation gates.

| Module | Route Path | Required Permission | Action-Level Gate & Confirm Flow |
|---|---|---|---|
| **Overview** | `/` | Open to all authenticated admins | View-only analytics dashboard |
| **Employers** | `/employers` | `MANAGE_EMPLOYERS` | Block/unblock accounts with confirmation modal |
| **Skilled Workers** | `/workers` | `MANAGE_WORKERS` | Verification status toggle, badge awards, suspension |
| **KYC Verifications** | `/verifications` | `VERIFY_KYC` | Approve / Reject document submission with reason |
| **Jobs Lifecycle** | `/jobs` | `MANAGE_JOBS` | Force-cancel job, reassignment, dispatch override |
| **Invitations & Dispatch** | `/invitations` | `MANAGE_JOBS` | Re-dispatch invitation, cancel pending dispatch |
| **Job Sheets** | `/jobsheets` | `MANAGE_JOBS` | Force clock-out, verify completion photo evidence |
| **Categories & Skills** | `/categories` | `MANAGE_PLATFORM_CONFIG` | Create/edit trade category, base pricing, required skills |
| **Wallets & Watchlist** | `/wallets` | `MANAGE_WALLETS` | Block wallet at threshold, immutable credit/debit audit |
| **Payment Ledger** | `/payments` | `MANAGE_WALLETS` | Reconciliation view, gateway sync, CSV export |
| **Withdrawals Queue** | `/withdrawals` | `MANAGE_WITHDRAWALS` | Holding countdown, single approve/reject, bulk approve |
| **Disputes Mediation** | `/disputes` | `RESOLVE_DISPUTES` | SLA timer, refund allocation, penalty deduction via RPC |
| **Reviews Moderation** | `/reviews` | `MODERATE_REVIEWS` | Hide / unhide reviews, delete review with justification |
| **Badges System** | `/badges` | `MANAGE_PLATFORM_CONFIG` | Create badge rule, award badge to worker, revoke badge |
| **Notifications Hub** | `/notifications` | `MANAGE_NOTIFICATIONS` | Targeted audience push composer, broadcast trigger |
| **Marketplace Reports** | `/reports` | Open to all authenticated admins | Filter parameters, CSV export, Print/PDF export |
| **Admin Team Management** | `/admins` | `SUPER_ADMIN_ONLY` | Invite admin, granular permission matrix, suspend/delete |
| **Platform System Settings** | `/settings` | `SUPER_ADMIN_ONLY` | Fee %, holding periods, algorithm matching weights |
| **Administrative Audit Trail**| `/audit-logs`| `SUPER_ADMIN_ONLY` | Tamper-proof JSON/CSV dump, visual diff inspector |

---

## 8. Real-time Subscriptions & Command Palette (⌘K)

### Real-time Engine (`useMarketplaceRealtime`)
The console automatically subscribes to Supabase postgres changes on:
- **`jobs`**: Notifies on new job creation, assignments, cancellations, and disputes.
- **`withdrawals`**: Alerts when new payout requests enter the 48h holding queue.
- **`disputes`**: Real-time escalation alerts when employer/worker raise a conflict.
- **`notifications`**: Synchronizes administrative notifications and delivery logs.

### Command Palette (`CommandPalette.jsx`)
- Press **`⌘K`** (macOS) or **`Ctrl+K`** (Windows/Linux) from any screen to open the global console palette.
- Instantly search all 20 pages, queues, and platform settings.
- Jump directly to specific entities:
  - Jobs (e.g. `PB-JOB-1042`)
  - Workers (e.g. `Ramesh Kumar`)
  - Employers (e.g. `Sunita Verma`)
  - Disputes (e.g. `PB-DSP-3001`)
- Full keyboard navigation: `↑` / `↓` to select, `Enter` to execute, `Esc` to dismiss.

---

## 9. Data Export Standard (CSV, JSON, PDF)

All data exports in the platform route through `src/lib/exports.js`:

```javascript
import { exportToCsv, exportToJson, exportToPdfPrint } from "@/lib/exports";

// 1. Export CSV with RFC 4180 compliance and UTF-8 BOM (for Excel / Rupee ₹ symbol)
exportToCsv(dataRows, "patchbro_payments", [
  { header: "Payment ID", accessor: "id" },
  { header: "Amount", accessor: (r) => `₹${r.amount}` },
]);

// 2. Export raw technical JSON dumps (e.g. SOC2 audit trails)
exportToJson(auditTrailRows, "audit_trail_dump");

// 3. Isolated Print / PDF generation with PatchBro branding
exportToPdfPrint({
  title: "Monthly Settlement Report",
  subtitle: "Period: 01 Sep 2026 - 19 Sep 2026",
  headers: ["Transaction ID", "Worker", "Amount", "Status"],
  rows: formattedRows,
});
```

---

## 10. Production Deployment Guide (Vercel + Supabase)

### Deploying to Vercel

1. **Connect Repository**:
   - Push your branch to GitHub / GitLab.
   - Import the project into your [Vercel Dashboard](https://vercel.com).
2. **Build Settings**:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
3. **Environment Variables**:
   Add the following in Vercel Project Settings -> Environment Variables:
   - `VITE_SUPABASE_URL` = `https://<your-project>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `<your-production-anon-key>`
   - `VITE_APP_TITLE` = `Patch Bro Admin`
   - `VITE_USE_MOCK_FALLBACK` = `false`
4. **SPA Client-Side Routing**:
   The included `vercel.json` ensures that all deep-link routes route correctly to `index.html`:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

### Supabase Backend Provisioning

1. **Database Schema & Migrations**:
   Run database DDL scripts to create core tables:
   - `admin_users`, `admin_roles`, `admin_audit_logs`, `platform_config`
   - `jobs`, `job_sheets`, `job_invitations`, `categories`, `skills`
   - `workers`, `employers`, `verifications`, `badges`, `worker_badges`
   - `wallets`, `wallet_transactions`, `withdrawals`, `payments`, `disputes`
2. **Enable Realtime Publication**:
   In the Supabase SQL editor:
   ```sql
   ALTER PUBLICATION supabase_realtime ADD TABLE jobs;
   ALTER PUBLICATION supabase_realtime ADD TABLE withdrawals;
   ALTER PUBLICATION supabase_realtime ADD TABLE disputes;
   ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
   ```
3. **Edge Functions**:
   Deploy edge functions for external integrations:
   - `invite-admin`: Sends administrative magic invitation emails.
   - `send-push-notification`: Dispatches Firebase Cloud Messaging (FCM) / OneSignal payloads.

---

## License & Compliance

Confidential and Proprietary. Designed and engineered for **PatchBro Technologies Private Limited**.  
SOC2 Type II & ISO 27001 administrative compliance standards applied.
