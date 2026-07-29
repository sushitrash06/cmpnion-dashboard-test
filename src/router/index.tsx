import { createBrowserRouter } from "react-router-dom";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { DashboardOverview } from "../pages/DashboardOverview";
import { OrderManagement } from "../pages/OrderManagement";
import { GuestList } from "../pages/GuestList";
import { Analytics } from "../pages/Analytics";

// Placeholder components for stubbed routes
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex h-full items-center justify-center">
    <h2 className="text-2xl font-semibold text-muted-foreground">{title} Coming Soon</h2>
  </div>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      {
        index: true,
        element: <DashboardOverview />,
      },
      {
        path: "orders",
        element: <OrderManagement />,
      },
      {
        path: "guests",
        element: <GuestList />,
      },
      {
        path: "analytics",
        element: <Analytics />,
      },
      {
        path: "settings",
        element: <Placeholder title="Settings" />,
      },
      {
        path: "support",
        element: <Placeholder title="Support" />,
      },
    ],
  },
]);
