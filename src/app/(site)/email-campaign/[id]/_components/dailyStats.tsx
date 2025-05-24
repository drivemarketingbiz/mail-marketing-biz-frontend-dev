"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { format, subDays } from "date-fns";
import {
	AreaChart,
	Area,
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
import { useChartColors } from "@/hooks/use-chart-colors";

interface DailyStatsProps {
	campaignId: string;
	isSmsOnly?: boolean;
}

interface DailyStatsData {
	date: string;
	sent: number;
	opened: number;
	clicked: number;
	replied: number;
	failed: number;
	dailySendingLimit: number;
}

interface DailyStatsResponse {
	stats: DailyStatsData[];
	dailySendingLimit: number;
}

const DailyStats = ({ campaignId, isSmsOnly }: DailyStatsProps) => {
	const [timeRange, setTimeRange] = useState("7");
	const { chartColors, lineChartColors } = useChartColors();

	const { data, isLoading } = useApiQuery<Response<DailyStatsResponse>>(
		["campaign-daily-stats", campaignId, timeRange],
		`/email-campaigns/${campaignId}/daily-stats?days=${timeRange}`
	);

	const formatDate = (dateStr: string) => {
		return format(new Date(dateStr), "MMM d");
	};

	// Get color palette for the 5 areas
	const areaColors = {
		sent: chartColors[0], // Primary color
		opened: chartColors[1], // Secondary variation
		clicked: chartColors[2], // Tertiary variation
		replied: chartColors[3], // Fourth variation
		failed: lineChartColors.danger, // Destructive color for failed
	};

	const getChartData = () => {
		if (isLoading || !data?.data?.stats) {
			// Return empty data for loading state
			const emptyData = [];
			const today = new Date();

			for (let i = parseInt(timeRange) - 1; i >= 0; i--) {
				emptyData.push({
					date: format(subDays(today, i), "yyyy-MM-dd"),
					sent: 0,
					opened: 0,
					clicked: 0,
					replied: 0,
					failed: 0,
					dailySendingLimit: 0,
				});
			}

			return emptyData;
		}

		return data.data.stats.map((day) => ({
			...day,
			date: formatDate(day.date),
		}));
	};

	const CustomTooltip = ({ active, payload, label }: any) => {
		if (active && payload && payload.length) {
			return (
				<div className="bg-background p-3 border rounded-md shadow-sm">
					<p className="font-medium">{label}</p>
					<div className="space-y-1 mt-2">
						{payload.map((entry: any, index: number) => (
							<p key={index} style={{ color: entry.color }}>
								{entry.name}: {entry.value}
							</p>
						))}
					</div>
				</div>
			);
		}
		return null;
	};

	return (
		<Card className="p-6 w-full">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Daily Performance</h3>
					<p className="text-sm text-muted-foreground">
						Track your campaign performance over time
					</p>
				</div>
				<Select value={timeRange} onValueChange={setTimeRange}>
					<SelectTrigger className="w-[120px]">
						<SelectValue placeholder="Last 7 days" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="7">Last 7 days</SelectItem>
						<SelectItem value="14">Last 14 days</SelectItem>
						<SelectItem value="30">Last 30 days</SelectItem>
						<SelectItem value="90">Last 90 days</SelectItem>
					</SelectContent>
				</Select>
			</div>

			<div className="space-y-6">
				<div className="h-[400px]">
					{isLoading ? (
						<div className="h-full flex items-center justify-center">
							<div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
						</div>
					) : (
						<ResponsiveContainer width="100%" height="100%">
							<AreaChart
								data={getChartData()}
								margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
							>
								<defs>
									<linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
										<stop
											offset="5%"
											stopColor={areaColors.sent}
											stopOpacity={0.8}
										/>
										<stop
											offset="95%"
											stopColor={areaColors.sent}
											stopOpacity={0.1}
										/>
									</linearGradient>
									<linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
										<stop
											offset="5%"
											stopColor={areaColors.opened}
											stopOpacity={0.8}
										/>
										<stop
											offset="95%"
											stopColor={areaColors.opened}
											stopOpacity={0.1}
										/>
									</linearGradient>
									<linearGradient id="colorClicked" x1="0" y1="0" x2="0" y2="1">
										<stop
											offset="5%"
											stopColor={areaColors.clicked}
											stopOpacity={0.8}
										/>
										<stop
											offset="95%"
											stopColor={areaColors.clicked}
											stopOpacity={0.1}
										/>
									</linearGradient>
									<linearGradient id="colorReplied" x1="0" y1="0" x2="0" y2="1">
										<stop
											offset="5%"
											stopColor={areaColors.replied}
											stopOpacity={0.8}
										/>
										<stop
											offset="95%"
											stopColor={areaColors.replied}
											stopOpacity={0.1}
										/>
									</linearGradient>
									<linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
										<stop
											offset="5%"
											stopColor={areaColors.failed}
											stopOpacity={0.8}
										/>
										<stop
											offset="95%"
											stopColor={areaColors.failed}
											stopOpacity={0.1}
										/>
									</linearGradient>
								</defs>
								<CartesianGrid strokeDasharray="3 3" />
								<XAxis dataKey="date" />
								<YAxis />
								<Tooltip content={<CustomTooltip />} />
								<Legend />
								<Area
									type="monotone"
									dataKey="sent"
									name="Sent"
									stroke={areaColors.sent}
									fillOpacity={1}
									fill="url(#colorSent)"
								/>
								<Area
									type="monotone"
									dataKey="opened"
									name="Opened"
									stroke={areaColors.opened}
									fillOpacity={1}
									fill="url(#colorOpened)"
								/>
								<Area
									type="monotone"
									dataKey="clicked"
									name="Clicked"
									stroke={areaColors.clicked}
									fillOpacity={1}
									fill="url(#colorClicked)"
								/>
								<Area
									type="monotone"
									dataKey="replied"
									name="Replied"
									stroke={areaColors.replied}
									fillOpacity={1}
									fill="url(#colorReplied)"
								/>
								<Area
									type="monotone"
									dataKey="failed"
									name="Failed"
									stroke={areaColors.failed}
									fillOpacity={1}
									fill="url(#colorFailed)"
								/>
							</AreaChart>
						</ResponsiveContainer>
					)}
				</div>

				{data?.data?.dailySendingLimit && data.data.dailySendingLimit > 0 && (
					<div className="border rounded-lg p-4">
						<h4 className="text-sm font-medium mb-2">Daily Sending Limit</h4>
						<div className="flex items-center justify-between">
							<p className="text-2xl font-bold">
								{data.data.dailySendingLimit}
							</p>
							<p className="text-sm text-muted-foreground">
								Maximum emails that can be sent per day
							</p>
						</div>
						<p className="text-xs text-muted-foreground mt-2">
							This limit is based on your account plan and sender reputation.
							Contact support to increase your daily sending limit.
						</p>
					</div>
				)}
			</div>
		</Card>
	);
};

export default DailyStats;
