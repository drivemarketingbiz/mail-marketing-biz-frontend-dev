"use client";

import React, { useState } from "react";
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Legend,
} from "recharts";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipLoader } from "react-spinners";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useChartColors } from "@/hooks/use-chart-colors";
import { BarChart3, Mail, TrendingUp, AlertTriangle } from "lucide-react";

interface CampaignPerformanceData {
	date: string;
	totalCampaigns: number;
	openRate: number;
	clickRate: number;
	bounceRate: number;
	emailsSent: number;
}

const CampaignPerformanceChart = () => {
	const [timeRange, setTimeRange] = useState<string>("30");
	const [metric, setMetric] = useState<string>("rates");
	const { primary, lineChartColors } = useChartColors();

	const { data: performanceData, isFetching: isLoading } = useApiQuery<
		Response<CampaignPerformanceData[]>
	>(
		["admin-campaign-performance", timeRange],
		`/admin/analytics/campaign-performance?days=${timeRange}`
	);

	const formatDate = (dateStr: string) => {
		const date = new Date(dateStr);
		if (timeRange === "7") {
			return date.toLocaleDateString("en-US", {
				weekday: "short",
				month: "short",
				day: "numeric",
			});
		} else if (timeRange === "30") {
			return date.toLocaleDateString("en-US", {
				month: "short",
				day: "numeric",
			});
		} else {
			return date.toLocaleDateString("en-US", {
				month: "short",
				year: "2-digit",
			});
		}
	};

	const formatTooltipDate = (dateStr: string) => {
		return new Date(dateStr).toLocaleDateString("en-US", {
			weekday: "long",
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	const hasData = performanceData?.data && performanceData.data.length > 0;

	return (
		<Card className="w-full h-full">
			<CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
				<div className="flex items-center gap-2">
					<BarChart3 className="h-5 w-5 text-primary" />
					<CardTitle>Campaign Performance</CardTitle>
				</div>
				<div className="flex gap-2">
					<Select value={metric} onValueChange={(value) => setMetric(value)}>
						<SelectTrigger className="w-[120px]">
							<SelectValue placeholder="Metric" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="rates">Rates (%)</SelectItem>
							<SelectItem value="volume">Volume</SelectItem>
						</SelectContent>
					</Select>
					<Select
						value={timeRange}
						onValueChange={(value) => setTimeRange(value)}
					>
						<SelectTrigger className="w-[140px]">
							<SelectValue placeholder="Select range" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="7">Last 7 days</SelectItem>
							<SelectItem value="30">Last 30 days</SelectItem>
							<SelectItem value="90">Last 90 days</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<div className="flex justify-center items-center h-[350px]">
						<ClipLoader size={30} color={primary} />
					</div>
				) : !hasData ? (
					<div className="flex flex-col items-center justify-center h-[350px] gap-4">
						<Mail className="h-12 w-12 text-muted-foreground/30" />
						<p className="text-muted-foreground text-center">
							No campaign performance data available for the selected period
						</p>
					</div>
				) : (
					<div className="w-full h-[350px]">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart
								data={performanceData?.data}
								margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
							>
								<CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
								<XAxis
									dataKey="date"
									tick={{ fontSize: 12 }}
									tickFormatter={formatDate}
									stroke="hsl(var(--foreground))"
								/>
								<YAxis
									tick={{ fontSize: 12 }}
									stroke="hsl(var(--foreground))"
									tickFormatter={(value) =>
										metric === "rates" ? `${value}%` : value.toLocaleString()
									}
								/>
								<Tooltip
									contentStyle={{
										backgroundColor: "hsl(var(--background))",
										border: "1px solid hsl(var(--border))",
										borderRadius: "var(--radius)",
									}}
									labelStyle={{ color: "hsl(var(--foreground))" }}
									labelFormatter={formatTooltipDate}
									formatter={(value: number, name: string) => {
										const nameMap: Record<string, string> = {
											openRate: "Open Rate",
											clickRate: "Click Rate",
											bounceRate: "Bounce Rate",
											totalCampaigns: "Total Campaigns",
											emailsSent: "Emails Sent",
										};
										const suffix =
											metric === "rates" &&
											name !== "totalCampaigns" &&
											name !== "emailsSent"
												? "%"
												: "";
										return [
											`${value.toLocaleString()}${suffix}`,
											nameMap[name] || name,
										];
									}}
								/>
								<Legend
									formatter={(value: string) => {
										const nameMap: Record<string, string> = {
											openRate: "Open Rate",
											clickRate: "Click Rate",
											bounceRate: "Bounce Rate",
											totalCampaigns: "Total Campaigns",
											emailsSent: "Emails Sent",
										};
										return nameMap[value] || value;
									}}
								/>

								{metric === "rates" ? (
									<>
										<Bar
											dataKey="openRate"
											fill={lineChartColors.success}
											name="openRate"
											radius={[2, 2, 0, 0]}
										/>
										<Bar
											dataKey="clickRate"
											fill={lineChartColors.primary}
											name="clickRate"
											radius={[2, 2, 0, 0]}
										/>
										<Bar
											dataKey="bounceRate"
											fill={lineChartColors.danger}
											name="bounceRate"
											radius={[2, 2, 0, 0]}
										/>
									</>
								) : (
									<>
										<Bar
											dataKey="totalCampaigns"
											fill={lineChartColors.primary}
											name="totalCampaigns"
											radius={[2, 2, 0, 0]}
										/>
										<Bar
											dataKey="emailsSent"
											fill={lineChartColors.secondary}
											name="emailsSent"
											radius={[2, 2, 0, 0]}
										/>
									</>
								)}
							</BarChart>
						</ResponsiveContainer>
					</div>
				)}
			</CardContent>
		</Card>
	);
};

export default CampaignPerformanceChart;
