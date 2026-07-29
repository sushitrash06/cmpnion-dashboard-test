import { useState } from "react";
import { useAnalytics } from "../hooks/useAnalytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "../components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, ComposedChart } from "recharts";
import { TrendingUp, TrendingDown, Download, AlertTriangle, Clock, MoreVertical } from "lucide-react";
import { Button } from "../components/ui/button";
import * as XLSX from "xlsx";

export function Analytics() {
  const [timeRange, setTimeRange] = useState<"7d" | "30d">("30d");
  const { data, isLoading } = useAnalytics(timeRange);

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Analytics Overview</h1>
          <p className="text-muted-foreground">Loading insights...</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-[120px] rounded-xl" />
          <Skeleton className="h-[120px] rounded-xl" />
          <Skeleton className="h-[120px] rounded-xl" />
          <Skeleton className="h-[120px] rounded-xl" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-[400px] col-span-2 rounded-xl" />
          <Skeleton className="h-[400px] col-span-1 rounded-xl" />
        </div>
      </div>
    );
  }

  const { kpis, performance, demographics, ordersByService, slaAlerts } = data;

  const chartConfig = {
    revenue: { label: "Revenue", color: "hsl(215, 16%, 15%)" }, // Dark
    occupancy: { label: "Occupancy", color: "hsl(215, 16%, 90%)" }, // Light
  };

  const KPICard = ({ title, value, trend }: { title: string, value: string, trend: number }) => {
    const isPositive = trend >= 0;
    return (
      <Card className="shadow-sm border-muted/50 rounded-lg">
        <CardContent className="p-6">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">{title}</p>
          <h2 className="text-4xl font-extrabold tracking-tight mb-4">{value}</h2>
          <p className={`flex items-center text-sm font-semibold ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
            {isPositive ? <TrendingUp className="mr-1 h-4 w-4" /> : <TrendingDown className="mr-1 h-4 w-4" />}
            {isPositive ? '+' : ''}{trend}% vs last month
          </p>
        </CardContent>
      </Card>
    );
  };

  const exportToExcel = () => {
    if (!data) return;
    
    const wb = XLSX.utils.book_new();
    
    // Performance Sheet
    const wsPerformance = XLSX.utils.json_to_sheet(data.performance);
    XLSX.utils.book_append_sheet(wb, wsPerformance, "Performance");
    
    // KPIs Sheet
    const wsKpis = XLSX.utils.json_to_sheet([{
      "Total Revenue": data.kpis.totalRevenue.value,
      "Occupancy Rate (%)": data.kpis.occupancyRate.value,
      "ADR": data.kpis.adr.value,
      "RevPAR": data.kpis.revpar.value
    }]);
    XLSX.utils.book_append_sheet(wb, wsKpis, "KPIs");
    
    // Services Sheet
    const wsServices = XLSX.utils.json_to_sheet(data.ordersByService);
    XLSX.utils.book_append_sheet(wb, wsServices, "Orders By Service");
    XLSX.writeFile(wb, `Cmpnion_Analytics_${timeRange}.xlsx`);
  };

  return (
    <div className="space-y-8 pb-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Analytics Overview</h1>
          <p className="text-muted-foreground text-sm font-medium">Real-time performance metrics for Cmpnion.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-muted/50 p-1 rounded-md border shadow-sm">
            <Button 
              variant="ghost" 
              className={`h-8 text-xs font-semibold px-4 rounded-sm ${timeRange === "30d" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setTimeRange("30d")}
            >
              Last 30 Days
            </Button>
            <Button 
              variant="ghost" 
              className={`h-8 text-xs font-semibold px-4 rounded-sm ${timeRange === "7d" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setTimeRange("7d")}
            >
              Last 7 Days
            </Button>
          </div>
          <Button onClick={exportToExcel} className="h-9 px-4 font-semibold shadow-sm bg-[#0f172a] hover:bg-[#1e293b]">
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button>
        </div>
      </div>

      {/* KPIs Row */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <KPICard title="Total Revenue" value={`$${kpis.totalRevenue.value.toLocaleString()}`} trend={kpis.totalRevenue.trend} />
        <KPICard title="Occupancy Rate" value={`${kpis.occupancyRate.value}%`} trend={kpis.occupancyRate.trend} />
        <KPICard title="Avg. Daily Rate" value={`$${kpis.adr.value}`} trend={kpis.adr.trend} />
        <KPICard title="RevPAR" value={`$${kpis.revpar.value.toFixed(2)}`} trend={kpis.revpar.trend} />
      </div>

      {/* Middle Row: Revenue vs Occupancy & Demographics */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Revenue vs Occupancy Chart */}
        <Card className="col-span-full lg:col-span-2 shadow-sm border-muted/50 rounded-lg">
          <CardHeader className="flex flex-row items-start justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-bold">Revenue vs Occupancy</CardTitle>
              <CardDescription className="font-medium mt-1 text-muted-foreground">Performance correlation over the last {timeRange === "7d" ? "7" : "30"} days</CardDescription>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-[#0f172a]"></div>Revenue</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-[#e2e8f0]"></div>Occupancy</div>
            </div>
          </CardHeader>
          <CardContent className="h-[350px] pt-6">
            <ChartContainer config={chartConfig} className="h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={performance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={0}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="day" 
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 500 }}
                    dy={10}
                    ticks={["Day 1", "Day 7", "Day 14", "Day 21", "Day 30"]}
                  />
                  <YAxis hide yAxisId="left" />
                  <YAxis hide yAxisId="right" orientation="right" />
                  <ChartTooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }} 
                    content={<ChartTooltipContent />} 
                  />
                  <Bar yAxisId="right" dataKey="occupancy" fill="#e2e8f0" radius={[2, 2, 0, 0]} />
                  <Bar yAxisId="left" dataKey="revenue" fill="#0f172a" radius={[2, 2, 0, 0]} />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Guest Demographics */}
        <Card className="col-span-full lg:col-span-1 shadow-sm border-muted/50 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold">Guest Demographics</CardTitle>
            <CardDescription className="font-medium mt-1 text-muted-foreground">Distribution by Membership Level</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-between h-[350px] pb-6 pt-2">
            <div className="h-[200px] w-full mt-4">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                    <Pie
                      data={demographics}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={70}
                      outerRadius={95}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {demographics.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
            
            <div className="w-full space-y-3 mt-auto pt-4">
              {demographics.map((demo, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm font-semibold">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: demo.fill }}></div>
                    {demo.name}
                  </div>
                  <span>{demo.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Orders & SLA */}
      <div className="grid gap-6 lg:grid-cols-2">
        
        {/* Orders by Service */}
        <Card className="shadow-sm border-muted/50 rounded-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-bold">Orders by Service</CardTitle>
            <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            {(() => {
              const maxVal = ordersByService.length ? Math.max(...ordersByService.map(s => s.value)) : 1;
              return ordersByService.map((service, idx) => {
                const width = `${(service.value / maxVal) * 100}%`;
                return (
                  <div key={idx}>
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-sm font-bold text-foreground">{service.name}</span>
                      <span className="text-xs font-semibold text-muted-foreground">{service.value.toLocaleString()} orders</span>
                    </div>
                    <div className="h-2.5 w-full bg-muted/50 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0f172a] rounded-full" style={{ width }}></div>
                    </div>
                  </div>
                )
              });
            })()}
          </CardContent>
        </Card>

        {/* SLA Breach Alerts */}
        <Card className="shadow-sm border-muted/50 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold">SLA Breach Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {slaAlerts.map(alert => (
              <div 
                key={alert.id} 
                className={`p-4 rounded-md border-l-[3px] shadow-sm flex items-start gap-4 ${
                  alert.severity === 'CRITICAL' ? 'bg-white border-l-rose-600 border-y-muted border-r-muted' : 
                  'bg-white border-l-amber-500 border-y-muted border-r-muted'
                }`}
              >
                {alert.severity === 'CRITICAL' ? (
                  <AlertTriangle className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" />
                ) : (
                  <Clock className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                )}
                
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-foreground">{alert.title}</h4>
                  <p className="text-xs font-medium text-muted-foreground mt-1 mb-2">{alert.description}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className={`text-[10px] font-extrabold tracking-wider uppercase ${
                      alert.severity === 'CRITICAL' ? 'text-rose-600' : 'text-amber-600'
                    }`}>
                      {alert.severity}
                    </span>
                    <button className="text-xs font-bold text-[#0f172a] hover:underline underline-offset-2">
                      {alert.action}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
