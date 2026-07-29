import { createBrowserRouter } from "react-router-dom";
import React, { Suspense } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { ErrorBoundary } from "../components/shared/ErrorBoundary";
import { Skeleton } from "../components/ui/skeleton";

// Lazy loaded pages
const DashboardOverview = React.lazy(() => import("../pages/DashboardOverview").then(m => ({ default: m.DashboardOverview })));
const OrderManagement = React.lazy(() => import("../pages/OrderManagement").then(m => ({ default: m.OrderManagement })));
const GuestList = React.lazy(() => import("../pages/GuestList").then(m => ({ default: m.GuestList })));
const Analytics = React.lazy(() => import("../pages/Analytics").then(m => ({ default: m.Analytics })));
const Settings = React.lazy(() => import("../pages/Settings").then(m => ({ default: m.Settings })));
const Support = React.lazy(() => import("../pages/Support").then(m => ({ default: m.Support })));

// Loading fallback
const PageLoader = () => (
  <div className="space-y-6 pb-10 max-w-7xl mx-auto animate-in fade-in duration-500">
    <div className="flex flex-col gap-2">
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-4 w-1/4" />
    </div>
    <div className="grid gap-6 md:grid-cols-3">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
    <Skeleton className="h-96 w-full mt-6" />
  </div>
);

// Placeholder components for stubbed routes
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex h-full items-center justify-center">
    <h2 className="text-2xl font-semibold text-muted-foreground">{title} Coming Soon</h2>
  </div>
);

// Wrap element with Suspense and ErrorBoundary
const withProviders = (Element: React.ReactNode) => (
  <ErrorBoundary>
    <Suspense fallback={<PageLoader />}>
      {Element}
    </Suspense>
  </ErrorBoundary>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      {
        index: true,
        element: withProviders(<DashboardOverview />),
      },
      {
        path: "orders",
        element: withProviders(<OrderManagement />),
      },
      {
        path: "guests",
        element: withProviders(<GuestList />),
      },
      {
        path: "analytics",
        element: withProviders(<Analytics />),
      },
      {
        path: "settings",
        element: withProviders(<Settings />),
      },
      {
        path: "support",
        element: withProviders(<Support />),
      },
    ],
  },
]);
