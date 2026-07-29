import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { useMetrics, useOrders } from "../hooks/useOrders";
import { formatDistanceToNow } from "date-fns";
import { AlertCircle, ArrowUpRight, CheckCircle2, Clock, Users, Utensils, SprayCan, Sparkles } from "lucide-react";
import { Skeleton } from "../components/ui/skeleton";
import { Badge } from "../components/ui/badge";

export function DashboardOverview() {
  const { data: metrics, isLoading: isMetricsLoading } = useMetrics();
  const { data: ordersData, isLoading: isOrdersLoading } = useOrders({ status: "New" }, 1, 50);

  const activeAlerts = ordersData?.data?.filter(
    (o) => o.status === "New" && (new Date().getTime() - new Date(o.orderTime).getTime()) > 15 * 60 * 1000
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Good morning, Staff.</h1>
        <p className="text-muted-foreground">Here's what's happening at Grand Horizon today.</p>
      </div>

      {/* Metrics Row 1 */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Active Guests</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isMetricsLoading ? <Skeleton className="h-9 w-20" /> : (
              <>
                <div className="text-4xl font-bold">{metrics?.activeGuests}</div>
                <p className="text-sm font-semibold text-emerald-500 flex items-center mt-2">
                  <ArrowUpRight className="h-4 w-4 mr-1" />
                  +12% from yesterday
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-destructive">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Pending Orders</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="flex justify-between items-end">
            <div>
              {isMetricsLoading ? <Skeleton className="h-9 w-16" /> : (
                <div className="text-4xl font-bold">{metrics?.pendingOrders}</div>
              )}
              <p className="text-sm font-medium text-muted-foreground mt-2">
                {metrics?.criticalSlaOrders || 0} exceeding SLA thresholds
              </p>
            </div>
            {(metrics?.criticalSlaOrders ?? 0) > 0 && (
              <Badge variant="destructive" className="bg-destructive/15 text-destructive hover:bg-destructive/15 border-none font-bold">
                <AlertCircle className="h-3 w-3 mr-1" />
                {metrics?.criticalSlaOrders} Critical
              </Badge>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Revenue Today</CardTitle>
          </CardHeader>
          <CardContent>
            {isMetricsLoading ? <Skeleton className="h-9 w-24" /> : (
              <>
                <div className="text-4xl font-bold">${metrics?.revenueToday.toLocaleString()}</div>
                <div className="w-full bg-muted rounded-full h-1.5 mt-4 mb-2">
                  <div className="bg-primary h-1.5 rounded-full" style={{ width: '72%' }}></div>
                </div>
                <p className="text-sm text-muted-foreground font-medium">72% of daily target reached</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Metrics Row 2 */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isMetricsLoading ? <Skeleton className="h-8 w-16" /> : (
              <>
                <div className="text-3xl font-bold">{metrics?.completedOrders}</div>
                <p className="text-sm font-medium text-muted-foreground mt-1">Orders processed</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Avg. Value</CardTitle>
          </CardHeader>
          <CardContent>
            {isMetricsLoading ? <Skeleton className="h-8 w-16" /> : (
              <>
                <div className="text-3xl font-bold">${metrics?.averageOrderValue}</div>
                <p className="text-sm font-medium text-muted-foreground mt-1">Per transaction</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-foreground">Top Selling Services</CardTitle>
            <span className="text-xs font-semibold text-muted-foreground cursor-pointer hover:text-foreground">View All</span>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 text-blue-600 p-2 rounded-md"><Utensils className="h-4 w-4" /></div>
                <span className="font-semibold text-sm">Room Service</span>
              </div>
              <div className="text-sm font-medium">42 sales</div>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5"><div className="bg-primary h-1.5 rounded-full" style={{ width: '80%' }}></div></div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 text-green-600 p-2 rounded-md"><Sparkles className="h-4 w-4" /></div>
                <span className="font-semibold text-sm">Spa & Wellness</span>
              </div>
              <div className="text-sm font-medium">28 sales</div>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5"><div className="bg-primary h-1.5 rounded-full" style={{ width: '55%' }}></div></div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-orange-100 text-orange-600 p-2 rounded-md"><SprayCan className="h-4 w-4" /></div>
                <span className="font-semibold text-sm">Housekeeping</span>
              </div>
              <div className="text-sm font-medium">15 sales</div>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5"><div className="bg-primary h-1.5 rounded-full" style={{ width: '30%' }}></div></div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Alerts */}
      <Card className="border border-border/50 shadow-sm">
        <CardHeader className="pb-4 border-b">
          <CardTitle className="text-lg font-bold text-destructive flex items-center">
            <AlertCircle className="mr-2 h-5 w-5 fill-destructive text-destructive-foreground" />
            Critical Alerts Requiring Attention
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">SLA Breaches ({activeAlerts?.length || 0})</h3>
              {isOrdersLoading ? <Skeleton className="h-20 w-full" /> : (
                activeAlerts && activeAlerts.length > 0 ? (
                  activeAlerts.map(alert => (
                    <div key={alert.id} className="flex gap-4 p-4 rounded-lg bg-red-50/50 border border-red-100">
                      <div className="bg-destructive text-destructive-foreground font-bold h-10 w-10 shrink-0 rounded flex items-center justify-center">
                        {alert.roomNumber}
                      </div>
                      <div className="flex flex-col flex-1 justify-center">
                        <span className="font-semibold text-sm text-foreground">Late {alert.service} - Room {alert.roomNumber}</span>
                        <span className="text-xs font-semibold text-destructive mt-1">
                          {formatDistanceToNow(new Date(alert.orderTime))} delay (Target: 15 mins)
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 rounded-lg bg-muted/50 border border-border text-sm text-muted-foreground text-center">
                    No active SLA breaches.
                  </div>
                )
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Payment Failures (0)</h3>
              <div className="p-4 rounded-lg bg-muted/50 border border-border text-sm text-muted-foreground text-center">
                No recent payment failures detected.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

