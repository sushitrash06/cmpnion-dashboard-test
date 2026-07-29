import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Sidebar } from "../components/Sidebar";
import { Header } from "../components/Header";
import { useRealTimeOrders } from "../hooks/useRealTimeOrders";
import { trackEvent } from "../utils/analytics";

export function DashboardLayout() {
  const location = useLocation();
  
  // Track page views
  useEffect(() => {
    trackEvent("Page View", { path: location.pathname });
  }, [location.pathname]);

  // Enable real-time simulation
  useRealTimeOrders(true);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-background/50 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
