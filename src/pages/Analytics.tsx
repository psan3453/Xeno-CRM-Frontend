import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/services/api";
import { Send, CheckCircle, Eye, MousePointerClick, AlertCircle, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { ComponentType } from "react";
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
  Legend
} from "recharts";

interface EngagementDatum {
  name: string;
  opened: number;
  clicked: number;
}

interface AnalyticsBreakdownDatum {
  name: string;
  value: number;
  color?: string;
}

interface ConversionDatum {
  name: string;
  conversions: number;
}

interface AnalyticsData {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  failed: number;
  conversions: number;
  engagementTrends?: EngagementDatum[];
  deliveryChannels?: AnalyticsBreakdownDatum[];
  conversionTrends?: ConversionDatum[];
}

interface MetricCardProps {
  title: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
  isLoading: boolean;
  variant?: "default" | "success" | "danger" | "primary";
}

const numberFormatter = new Intl.NumberFormat("en-US");
const chartColors = ["#aa3bff", "#22c55e", "#c084fc", "#ef4444", "#d8b4fe", "#f59e0b"];

const formatNumber = (value: number | undefined) =>
  typeof value === "number" && Number.isFinite(value) ? numberFormatter.format(value) : "-";

function MetricCard({ title, value, icon: Icon, isLoading, variant = "default" }: MetricCardProps) {
  const isPrimary = variant === "primary";
  const iconColor = variant === "success" ? "text-green-500" : variant === "danger" ? "text-destructive" : isPrimary ? "" : "text-muted-foreground";
  const valueColor = variant === "danger" ? "text-destructive" : "";

  return (
    <Card className={isPrimary ? "bg-primary text-primary-foreground" : ""}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className={`text-sm font-medium ${isPrimary ? "text-primary-foreground/80" : ""}`}>{title}</CardTitle>
        <Icon className={`h-4 w-4 ${iconColor}`} />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className={`h-8 w-24 animate-pulse rounded-md ${isPrimary ? "bg-primary-foreground/25" : "bg-muted"}`} />
        ) : (
          <div className={`text-2xl font-bold ${valueColor}`}>{value}</div>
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

export default function Analytics() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchAnalytics() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await api.get<AnalyticsData>("/analytics", {
          signal: controller.signal,
        });

        setAnalyticsData(response.data);
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Failed to fetch analytics", requestError);
        setAnalyticsData(null);
        setError("Unable to load analytics. Please try again later.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchAnalytics();

    return () => {
      controller.abort();
    };
  }, []);

  const engagementData = useMemo<EngagementDatum[]>(() => {
    if (analyticsData?.engagementTrends?.length) {
      return analyticsData.engagementTrends;
    }

    if (!analyticsData) {
      return [];
    }

    return [{ name: "Current", opened: analyticsData.opened, clicked: analyticsData.clicked }];
  }, [analyticsData]);

  const deliveryData = useMemo<AnalyticsBreakdownDatum[]>(() => {
    if (analyticsData?.deliveryChannels?.length) {
      return analyticsData.deliveryChannels.map((entry, index) => ({
        ...entry,
        color: entry.color ?? chartColors[index % chartColors.length],
      }));
    }

    if (!analyticsData) {
      return [];
    }

    return [
      { name: "Delivered", value: analyticsData.delivered, color: chartColors[1] },
      { name: "Failed", value: analyticsData.failed, color: chartColors[3] },
    ];
  }, [analyticsData]);

  const conversionData = useMemo<ConversionDatum[]>(() => {
    if (analyticsData?.conversionTrends?.length) {
      return analyticsData.conversionTrends;
    }

    if (!analyticsData) {
      return [];
    }

    return [{ name: "Current", conversions: analyticsData.conversions }];
  }, [analyticsData]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics Overview</h1>
        <p className="text-muted-foreground mt-1">Deep dive into your campaign metrics and performance.</p>
      </div>

      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <MetricCard title="Sent" value={formatNumber(analyticsData?.sent)} icon={Send} isLoading={isLoading} />
        <MetricCard title="Delivered" value={formatNumber(analyticsData?.delivered)} icon={CheckCircle} isLoading={isLoading} variant="success" />
        <MetricCard title="Opened" value={formatNumber(analyticsData?.opened)} icon={Eye} isLoading={isLoading} />
        <MetricCard title="Clicked" value={formatNumber(analyticsData?.clicked)} icon={MousePointerClick} isLoading={isLoading} />
        <MetricCard title="Failed" value={formatNumber(analyticsData?.failed)} icon={AlertCircle} isLoading={isLoading} variant="danger" />
        <MetricCard title="Conversions" value={formatNumber(analyticsData?.conversions)} icon={TrendingUp} isLoading={isLoading} variant="primary" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle>Engagement Trends</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            {isLoading ? (
              <ChartSkeleton />
            ) : engagementData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e4e7" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b6375" }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b6375" }} />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Legend iconType="circle" />
                  <Line type="monotone" dataKey="opened" name="Opened" stroke="hsl(var(--primary))" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="clicked" name="Clicked" stroke="hsl(var(--secondary-foreground))" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartState />
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Delivery Channels</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoading ? (
              <div className="mx-auto h-40 w-40 animate-pulse rounded-full bg-muted" />
            ) : deliveryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deliveryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={0}
                    outerRadius={100}
                    dataKey="value"
                  >
                    {deliveryData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="#fff" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Legend iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartState />
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Daily Conversions</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoading ? (
              <ChartSkeleton />
            ) : conversionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={conversionData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e4e7" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b6375" }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b6375" }} />
                  <Tooltip cursor={{ fill: "rgba(170, 59, 255, 0.05)" }} contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Bar dataKey="conversions" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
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
