"use client";

import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { WarmupAnalytics, WarmupConfig } from "@/interfaces/warmup";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import WarmupMetricsChart from "./warmupMetricsChart";
import WarmupDomainMetrics from "./warmupDomainMetrics";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface WarmupDetailsProps {
  id: string;
}

export default function WarmupDetails({ id }: WarmupDetailsProps) {
  const { data: config, isLoading: isLoadingConfig } = useApiQuery<
    Response<WarmupConfig>
  >(["warmup-config", id], `/warmup/${id}`);

  const { data: analytics, isLoading: isLoadingAnalytics } = useApiQuery<
    Response<WarmupAnalytics>
  >(["warmup-analytics", id], `/warmup/${id}/analytics`);

  if (isLoadingConfig || isLoadingAnalytics) {
    return <div>Loading...</div>;
  }

  if (!config?.data || !analytics?.data) {
    return <div>Failed to load warmup details</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/warmup">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">{config.data.name}</h1>
          <Badge
            variant={
              config.data.status === "completed"
                ? "default"
                : config.data.status === "active"
                ? "secondary"
                : config.data.status === "failed"
                ? "destructive"
                : "outline"
            }
            className="capitalize"
          >
            {config.data.status.replace(/_/g, " ")}
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivery Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(analytics.data.overallDeliveryRate * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(analytics.data.overallOpenRate * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reply Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(analytics.data.overallReplyRate * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Spam Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.data.averageSpamScore.toFixed(1)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <WarmupMetricsChart data={analytics.data.timeBasedMetrics} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Domain Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <WarmupDomainMetrics data={analytics.data.domainMetrics} />
        </CardContent>
      </Card>
    </div>
  );
} 