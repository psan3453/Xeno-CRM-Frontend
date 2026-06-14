import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { Users, Megaphone, Smartphone, Mail, Rocket } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

interface Campaign {
  id: string | number;
  campaignName: string;
  audienceSize: number;
  channel: string;
  status: string;
}

interface CampaignsResponse {
  campaigns: Campaign[];
}

const numberFormatter = new Intl.NumberFormat("en-US");

const formatNumber = (value: number) =>
  Number.isFinite(value) ? numberFormatter.format(value) : "-";

const getCampaignIcon = (channel: string) => {
  const normalizedChannel = channel.toLowerCase();

  if (normalizedChannel.includes("email")) {
    return Mail;
  }

  return Smartphone;
};

const getStatusVariant = (status: string) => {
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === "active") {
    return "default";
  }

  if (normalizedStatus === "draft") {
    return "secondary";
  }

  return "outline";
};

function CampaignCardSkeleton() {
  return (
    <Card className="border-border/60">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="h-9 w-9 animate-pulse rounded-lg bg-muted" />
          <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="h-7 w-3/4 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="h-5 w-32 animate-pulse rounded bg-muted" />
          <div className="h-5 w-28 animate-pulse rounded bg-muted" />
        </div>
      </CardContent>
      <CardFooter>
        <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
      </CardFooter>
    </Card>
  );
}

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCampaigns() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await api.get<CampaignsResponse | Campaign[]>("/campaigns", {
          signal: controller.signal,
        });
        const campaignList = Array.isArray(response.data) ? response.data : response.data.campaigns;

        setCampaigns(campaignList);
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Failed to fetch campaigns", requestError);
        setCampaigns([]);
        setError("Unable to load campaigns. Please try again later.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchCampaigns();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-muted-foreground mt-1">Create, manage, and track your marketing campaigns.</p>
        </div>
        <Button className="shrink-0 group">
          <Rocket className="mr-2 h-4 w-4 group-hover:animate-bounce" />
          Launch Campaign
        </Button>
      </div>

      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, index) => <CampaignCardSkeleton key={index} />)
        ) : campaigns.length > 0 ? (
          campaigns.map((campaign) => {
            const CampaignIcon = getCampaignIcon(campaign.channel);

            return (
              <Card key={campaign.id} className="hover:shadow-lg transition-all duration-300 border-border/60 hover:border-primary/30 group">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary mb-2 group-hover:scale-110 transition-transform">
                      <CampaignIcon className="h-5 w-5" />
                    </div>
                    <Badge
                      variant={getStatusVariant(campaign.status)}
                      className={campaign.status.toLowerCase() === "active" ? "bg-green-500 hover:bg-green-600 text-white" : ""}
                    >
                      {campaign.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl line-clamp-1">{campaign.campaignName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center text-sm">
                      <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span className="text-muted-foreground mr-2">Audience:</span>
                      <span className="font-medium text-foreground">{formatNumber(campaign.audienceSize)}</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Megaphone className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span className="text-muted-foreground mr-2">Channel:</span>
                      <span className="font-medium text-foreground">{campaign.channel}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Link to={`/campaigns/${campaign.id}`} className="w-full">
                    <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      View Details
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })
        ) : (
          <Card className="md:col-span-2 lg:col-span-3">
            <CardContent className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              No campaigns found.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
