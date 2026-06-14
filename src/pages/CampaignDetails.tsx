import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { ArrowLeft, Users, Send, MousePointerClick, CheckCircle, TrendingUp } from "lucide-react";

interface CampaignDetailsData {
  id: string | number;
  campaignName?: string;
  audienceSize: number;
  deliveries: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  revenue: number;
}

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  isLoading: boolean;
  highlighted?: boolean;
}

const numberFormatter = new Intl.NumberFormat("en-US");
const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const formatNumber = (value: number | undefined) =>
  typeof value === "number" && Number.isFinite(value) ? numberFormatter.format(value) : "-";

const formatPercent = (value: number | undefined) => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "-";
  }

  return `${value.toFixed(1)}%`;
};

const formatCurrency = (value: number | undefined) =>
  typeof value === "number" && Number.isFinite(value) ? currencyFormatter.format(value) : "-";

function MetricCard({ title, value, icon: Icon, isLoading, highlighted = false }: MetricCardProps) {
  return (
    <Card className={`hover:shadow-md transition-shadow ${highlighted ? "bg-gradient-to-br from-primary/10 to-transparent border-primary/20" : ""}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className={`text-sm font-medium ${highlighted ? "text-primary" : "text-muted-foreground"}`}>{title}</CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-9 w-28 animate-pulse rounded-md bg-muted" />
        ) : (
          <div className={`text-3xl font-bold ${highlighted ? "text-primary" : "text-foreground"}`}>{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

export default function CampaignDetails() {
  const { id } = useParams();
  const [campaignData, setCampaignData] = useState<CampaignDetailsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCampaignDetails() {
      if (!id) {
        setError("Campaign ID is missing.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await api.get<CampaignDetailsData>(`/campaigns/${id}`, {
          signal: controller.signal,
        });

        setCampaignData(response.data);
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Failed to fetch campaign details", requestError);
        setCampaignData(null);
        setError("Unable to load campaign details. Please try again later.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchCampaignDetails();

    return () => {
      controller.abort();
    };
  }, [id]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Link to="/campaigns">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isLoading ? "Loading campaign..." : campaignData?.campaignName ?? "Campaign Details"}
          </h1>
          <p className="text-muted-foreground mt-1">Campaign Performance Details (ID: {id})</p>
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <MetricCard title="Audience Size" value={formatNumber(campaignData?.audienceSize)} icon={Users} isLoading={isLoading} />
        <MetricCard title="Deliveries" value={formatNumber(campaignData?.deliveries)} icon={Send} isLoading={isLoading} />
        <MetricCard title="Open Rate" value={formatPercent(campaignData?.openRate)} icon={CheckCircle} isLoading={isLoading} />
        <MetricCard title="Click Rate" value={formatPercent(campaignData?.clickRate)} icon={MousePointerClick} isLoading={isLoading} />
        <MetricCard title="Conversion Rate" value={formatPercent(campaignData?.conversionRate)} icon={TrendingUp} isLoading={isLoading} />
        <MetricCard title="Generated Revenue" value={formatCurrency(campaignData?.revenue)} icon={TrendingUp} isLoading={isLoading} highlighted />
      </div>
    </div>
  );
}
