"use client";

import React, { useState } from "react";
import {
	LineChart,
	Line,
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
import { Activity, Mail, MessageSquare, Search } from "lucide-react";

interface SystemActivityData {
	date: string;
	emailCampaigns: number;
	scrapingJobs: number;
	conversations: number;
	contacts: number;
}

const SystemActivityChart = () => {
	const [timeRange, setTimeRange] = useState<string>("30");
	const { primary, lineChartColors } = useChartColors();

	const { data: activityData, isFetching: isLoading } = useApiQuery<
		Response<SystemActivityData[]>
	>(
		["admin-system-activity", timeRange],
		`/admin/analytics/system-activity?days=${timeRange}`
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

	const hasData = activityData?.data && activityData.data.length > 0;

	return (
		<Card className="w-full h-full">
			<CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
				<div className="flex items-center gap-2">
					<Activity className="h-5 w-5 text-primary" />
					<CardTitle>System Activity</CardTitle>
				</div>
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
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<div className="flex justify-center items-center h-[300px]">
						<ClipLoader size={30} color={primary} />
					</div>
				) : !hasData ? (
					<div className="flex flex-col items-center justify-center h-[300px] gap-4">
						<Activity className="h-12 w-12 text-muted-foreground/30" />
						<p className="text-muted-foreground text-center">
							No system activity data available for the selected period
						</p>
					</div>
				) : (
					<div className="w-full h-[300px]">
						<ResponsiveContainer width="100%" height="100%">
							<LineChart data={activityData?.data}>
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
											emailCampaigns: "Email Campaigns",
											scrapingJobs: "Scraping Jobs",
											conversations: "Conversations",
											contacts: "New Contacts",
										};
										return [value.toLocaleString(), nameMap[name] || name];
									}}
								/>
								<Legend
									formatter={(value: string) => {
										const nameMap: Record<string, string> = {
											emailCampaigns: "Email Campaigns",
											scrapingJobs: "Scraping Jobs",
											conversations: "Conversations",
											contacts: "New Contacts",
										};
										return nameMap[value] || value;
									}}
								/>
								<Line
									type="monotone"
									dataKey="emailCampaigns"
									stroke={lineChartColors.primary}
									strokeWidth={2}
									dot={{ r: 3 }}
									activeDot={{ r: 5, fill: lineChartColors.primary }}
								/>
								<Line
									type="monotone"
									dataKey="scrapingJobs"
									stroke={lineChartColors.secondary}
									strokeWidth={2}
									dot={{ r: 3 }}
									activeDot={{ r: 5, fill: lineChartColors.secondary }}
								/>
								<Line
									type="monotone"
									dataKey="conversations"
									stroke={lineChartColors.success}
									strokeWidth={2}
									dot={{ r: 3 }}
									activeDot={{ r: 5, fill: lineChartColors.success }}
								/>
								<Line
									type="monotone"
									dataKey="contacts"
									stroke={lineChartColors.warning}
									strokeWidth={2}
									dot={{ r: 3 }}
									activeDot={{ r: 5, fill: lineChartColors.warning }}
								/>
							</LineChart>
						</ResponsiveContainer>
					</div>
				)}
			</CardContent>
		</Card>
	);
};

export default SystemActivityChart;
