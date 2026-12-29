import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/app/guards/ProtectedRoute";
import { PermissionGate } from "@/app/guards/PermissionGate";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { PERMISSIONS } from "@/lib/permissions";

// Shimmer Skeleton Fallback for Lazy Loading (No raw spinners!)
function PageFallback() {
  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
      <PageSkeleton />
    </div>
  );
}

// 20 Feature Modules Lazy Loaded with React.lazy
const LoginPage = lazy(() =>
  import("@/features/auth").then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = lazy(() =>
  import("@/features/dashboard").then((m) => ({ default: m.DashboardPage }))
);
const JobsListPage = lazy(() =>
  import("@/features/jobs").then((m) => ({ default: m.JobsListPage }))
);
const JobDetailPage = lazy(() =>
  import("@/features/jobs").then((m) => ({ default: m.JobDetailPage }))
);
const InvitationsPage = lazy(() =>
  import("@/features/invitations").then((m) => ({ default: m.InvitationsPage }))
);
const JobSheetsListPage = lazy(() =>
  import("@/features/jobsheets").then((m) => ({ default: m.JobSheetsListPage }))
);
const JobSheetDetailPage = lazy(() =>
  import("@/features/jobsheets").then((m) => ({ default: m.JobSheetDetailPage }))
);
const CategoriesPage = lazy(() =>
  import("@/features/categories").then((m) => ({ default: m.CategoriesPage }))
);
const EmployersListPage = lazy(() =>
  import("@/features/employers").then((m) => ({ default: m.EmployersListPage }))
);
const EmployerDetailPage = lazy(() =>
  import("@/features/employers").then((m) => ({ default: m.EmployerDetailPage }))
);
const WorkersListPage = lazy(() =>
  import("@/features/workers").then((m) => ({ default: m.WorkersListPage }))
);
const WorkerDetailPage = lazy(() =>
  import("@/features/workers").then((m) => ({ default: m.WorkerDetailPage }))
);
const VerificationsPage = lazy(() =>
  import("@/features/verifications").then((m) => ({ default: m.VerificationsPage }))
);
const BadgesPage = lazy(() =>
  import("@/features/badges").then((m) => ({ default: m.BadgesPage }))
);
const WalletsPage = lazy(() =>
  import("@/features/wallets").then((m) => ({ default: m.WalletsPage }))
);
const PaymentsPage = lazy(() =>
  import("@/features/payments").then((m) => ({ default: m.PaymentsPage }))
);
const WithdrawalsPage = lazy(() =>
  import("@/features/withdrawals").then((m) => ({ default: m.WithdrawalsPage }))
);
const DisputesListPage = lazy(() =>
  import("@/features/disputes").then((m) => ({ default: m.DisputesListPage }))
);
const DisputeDetailPage = lazy(() =>
  import("@/features/disputes").then((m) => ({ default: m.DisputeDetailPage }))
);
const ReviewsPage = lazy(() =>
  import("@/features/reviews").then((m) => ({ default: m.ReviewsPage }))
);
const NotificationsPage = lazy(() =>
  import("@/features/notifications").then((m) => ({ default: m.NotificationsPage }))
);
const ReportsPage = lazy(() =>
  import("@/features/reports").then((m) => ({ default: m.ReportsPage }))
);
const SettingsPage = lazy(() =>
  import("@/features/settings").then((m) => ({ default: m.SettingsPage }))
);
const AdminsPage = lazy(() =>
  import("@/features/admins").then((m) => ({ default: m.AdminsPage }))
);
const AuditLogsPage = lazy(() =>
  import("@/features/audit-logs").then((m) => ({ default: m.AuditLogsPage }))
);
import Forbidden from "@/pages/Forbidden";
const NotFound = lazy(() => import("@/pages/NotFound"));

export function AppRouter() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Public Authentication Route */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/403" element={<Forbidden />} />
          <Route path="/404" element={<NotFound />} />

          {/* Authenticated Admin Shell */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              {/* Overview */}
              <Route
                path="/"
                element={
                  <RouteErrorBoundary routeName="Marketplace Dashboard">
                    <DashboardPage />
                  </RouteErrorBoundary>
                }
              />

              {/* Users */}
              <Route
                path="/employers"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_EMPLOYERS}>
                    <RouteErrorBoundary routeName="Employers Directory">
                      <EmployersListPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/employers/:id"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_EMPLOYERS}>
                    <RouteErrorBoundary routeName="Employer Profile">
                      <EmployerDetailPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/workers"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_WORKERS}>
                    <RouteErrorBoundary routeName="Skilled Workers Directory">
                      <WorkersListPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/workers/:id"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_WORKERS}>
                    <RouteErrorBoundary routeName="Technician Profile">
                      <WorkerDetailPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/verifications"
                element={
                  <PermissionGate permission={PERMISSIONS.VERIFY_KYC}>
                    <RouteErrorBoundary routeName="KYC Document Verifications">
                      <VerificationsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />

              {/* Operations */}
              <Route
                path="/jobs"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_JOBS}>
                    <RouteErrorBoundary routeName="Jobs Lifecycle">
                      <JobsListPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/jobs/:id"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_JOBS}>
                    <RouteErrorBoundary routeName="Job Details">
                      <JobDetailPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/invitations"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_JOBS}>
                    <RouteErrorBoundary routeName="Dispatch Invitations">
                      <InvitationsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/jobsheets"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_JOBS}>
                    <RouteErrorBoundary routeName="Job Sheets">
                      <JobSheetsListPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/jobsheets/:jobId"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_JOBS}>
                    <RouteErrorBoundary routeName="Job Sheet Assessment">
                      <JobSheetDetailPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />

              {/* Finance */}
              <Route
                path="/wallets"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_WALLETS}>
                    <RouteErrorBoundary routeName="Worker Wallets">
                      <WalletsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/payments"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_WALLETS}>
                    <RouteErrorBoundary routeName="Payment Ledger">
                      <PaymentsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/withdrawals"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_WITHDRAWALS}>
                    <RouteErrorBoundary routeName="Withdrawals Queue">
                      <WithdrawalsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />

              {/* Trust & Safety */}
              <Route
                path="/disputes"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_DISPUTES}>
                    <RouteErrorBoundary routeName="Disputes Resolution">
                      <DisputesListPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/disputes/:id"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_DISPUTES}>
                    <RouteErrorBoundary routeName="Dispute Investigation">
                      <DisputeDetailPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/reviews"
                element={
                  <PermissionGate permission={PERMISSIONS.MODERATE_REVIEWS}>
                    <RouteErrorBoundary routeName="Reviews Moderation">
                      <ReviewsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/badges"
                element={
                  <PermissionGate permission={PERMISSIONS.MANAGE_BADGE_RULES}>
                    <RouteErrorBoundary routeName="Badges & Reputation">
                      <BadgesPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />

              {/* System */}
              <Route
                path="/notifications"
                element={
                  <PermissionGate permission={PERMISSIONS.SEND_NOTIFICATIONS}>
                    <RouteErrorBoundary routeName="Notifications Broadcast">
                      <NotificationsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/reports"
                element={
                  <PermissionGate permission={PERMISSIONS.VIEW_FINANCIAL_REPORTS}>
                    <RouteErrorBoundary routeName="Financial Reports">
                      <ReportsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />

              {/* Super Admin Console */}
              <Route
                path="/categories"
                element={
                  <PermissionGate superAdminOnly>
                    <RouteErrorBoundary routeName="Categories & Skills Taxonomy">
                      <CategoriesPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/super-admin/categories"
                element={<Navigate to="/categories" replace />}
              />
              <Route
                path="/super-admin"
                element={<Navigate to="/categories" replace />}
              />
              <Route
                path="/settings"
                element={
                  <PermissionGate superAdminOnly>
                    <RouteErrorBoundary routeName="Platform Parameters">
                      <SettingsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/admins"
                element={
                  <PermissionGate superAdminOnly>
                    <RouteErrorBoundary routeName="Staff Admins">
                      <AdminsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />
              <Route
                path="/audit-logs"
                element={
                  <PermissionGate superAdminOnly>
                    <RouteErrorBoundary routeName="Audit Logs Trail">
                      <AuditLogsPage />
                    </RouteErrorBoundary>
                  </PermissionGate>
                }
              />

              {/* 404 Inside Shell */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>

          {/* Global Fallback Route */}
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default AppRouter;
