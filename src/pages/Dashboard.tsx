import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/services/api";
import { Users, Megaphone, MousePointerClick, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

interface CampaignPerformanceDatum {
  name: string;
  campaigns: number;
}

interface ChannelDistributionDatum {
  name: string;
  value: number;
  color?: string;
}

interface DeliveryTrendDatum {
  name: string;
  deliveries: number;
}

interface DashboardData {
  totalCustomers: number;
  totalCampaigns: number;
  avgOpenRate: number;
  conversionRate: number;
  campaignPerformance: CampaignPerformanceDatum[];
  channelDistribution: ChannelDistributionDatum[];
  deliveryTrend: DeliveryTrendDatum[];
}

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  isLoading: boolean;
}

const channelColors = ["#aa3bff", "#c084fc", "#d8b4fe", "#e9d5ff"];

const numberFormatter = new Intl.NumberFormat("en-US");

const formatNumber = (value: number | undefined) =>
  typeof value === "number" && Number.isFinite(value) ? numberFormatter.format(value) : "-";

const formatPercent = (value: number | undefined) => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "-";
  }

  return `${value.toFixed(1)}%`;
};

function MetricCard({ title, value, icon: Icon, isLoading }: MetricCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-8 w-24 animate-pulse rounded-md bg-muted" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

function ChartSkeleton() {
  return (
    <div className="flex h-full items-end gap-3">
      <div className="h-2/5 flex-1 animate-pulse rounded-t-md bg-muted" />
      <div className="h-3/5 flex-1 animate-pulse rounded-t-md bg-muted" />
      <div className="h-1/2 flex-1 animate-pulse rounded-t-md bg-muted" />
      <div className="h-4/5 flex-1 animate-pulse rounded-t-md bg-muted" />
      <div className="h-2/3 flex-1 animate-pulse rounded-t-md bg-muted" />
    </div>
  );
}

function EmptyChartState() {
  return (
    <div className="flex h-full items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
      No data available
    </div>
  );
}

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchDashboardData() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await api.get<DashboardData>("/dashboard", {
          signal: controller.signal,
        });

        setDashboardData(response.data);
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Failed to fetch dashboard data", requestError);
        setError("Unable to load dashboard data. Please try again later.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchDashboardData();

    return () => {
      controller.abort();
    };
  }, []);

  const channelDistribution = useMemo(
    () =>
      dashboardData?.channelDistribution.map((entry, index) => ({
        ...entry,
        color: entry.color ?? channelColors[index % channelColors.length],
      })) ?? [],
    [dashboardData?.channelDistribution],
  );

  const campaignPerformance = dashboardData?.campaignPerformance ?? [];
  const deliveryTrend = dashboardData?.deliveryTrend ?? [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back. Here's what's happening with your CRM today.</p>
      </div>

      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Customers" value={formatNumber(dashboardData?.totalCustomers)} icon={Users} isLoading={isLoading} />
        <MetricCard title="Total Campaigns" value={formatNumber(dashboardData?.totalCampaigns)} icon={Megaphone} isLoading={isLoading} />
        <MetricCard title="Avg. Open Rate" value={formatPercent(dashboardData?.avgOpenRate)} icon={MousePointerClick} isLoading={isLoading} />
        <MetricCard title="Conversion Rate" value={formatPercent(dashboardData?.conversionRate)} icon={TrendingUp} isLoading={isLoading} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Campaign Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoading ? (
              <ChartSkeleton />
            ) : campaignPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campaignPerformance}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e4e7" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b6375" }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b6375" }} />
                  <Tooltip cursor={{ fill: "rgba(170, 59, 255, 0.05)" }} contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Bar dataKey="campaigns" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartState />
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Channel Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            {isLoading ? (
              <div className="h-40 w-40 animate-pulse rounded-full bg-muted" />
            ) : channelDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {channelDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartState />
            )}
          </CardContent>
        </Card>

        <Card className="col-span-7 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Deliveries Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoading ? (
              <ChartSkeleton />
            ) : deliveryTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={deliveryTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e4e7" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b6375" }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b6375" }} />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Line type="monotone" dataKey="deliveries" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: "hsl(var(--primary))" }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartState />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
