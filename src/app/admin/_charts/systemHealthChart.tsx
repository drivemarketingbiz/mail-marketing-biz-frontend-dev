"use client";

import React, { useState } from "react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipLoader } from "react-spinners";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useChartColors } from "@/hooks/use-chart-colors";
import { Activity, Server, AlertTriangle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SystemHealthData {
	timestamp: string;
	responseTime: number; // in milliseconds
	errorRate: number; // percentage
	cpuUsage: number; // percentage
	memoryUsage: number; // percentage
	dbConnections: number; // count
}

interface SystemStatus {
	status: "healthy" | "warning" | "critical";
	uptime: number; // percentage
	lastCheck: string;
}

const SystemHealthChart = () => {
	const [timeRange, setTimeRange] = useState<string>("24");
	const { primary, lineChartColors, gradients } = useChartColors();

	const { data: healthData, isFetching: isLoadingHealth } = useApiQuery<
		Response<SystemHealthData[]>
	>(
		["admin-system-health", timeRange],
		`/admin/analytics/system-health?hours=${timeRange}`
	);

	const { data: statusData, isFetching: isLoadingStatus } = useApiQuery<
		Response<SystemStatus>
	>(["admin-system-status"], "/admin/analytics/system-status");

	const formatTime = (timeStr: string) => {
		const date = new Date(timeStr);
		if (timeRange === "24") {
			return date.toLocaleTimeString("en-US", {
				hour: "2-digit",
				minute: "2-digit",
			});
		} else {
			return date.toLocaleDateString("en-US", {
				month: "short",
				day: "numeric",
				hour: "2-digit",
			});
		}
	};

	const formatTooltipTime = (timeStr: string) => {
		return new Date(timeStr).toLocaleString("en-US", {
			weekday: "short",
			year: "numeric",
			month: "long",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "healthy":
				return "bg-green-500";
			case "warning":
				return "bg-yellow-500";
			case "critical":
				return "bg-red-500";
			default:
				return "bg-gray-500";
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "healthy":
				return <CheckCircle className="h-4 w-4" />;
			case "warning":
				return <AlertTriangle className="h-4 w-4" />;
			case "critical":
				return <Server className="h-4 w-4" />;
			default:
				return <Activity className="h-4 w-4" />;
		}
	};

	const hasData = healthData?.data && healthData.data.length > 0;

	return (
		<Card className="w-full h-full">
			<CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
				<div className="flex items-center gap-3">
					<div className="flex items-center gap-2">
						<Activity className="h-5 w-5 text-primary" />
						<CardTitle>System Health</CardTitle>
					</div>
					{statusData?.data && (
						<Badge
							variant="outline"
							className={`${getStatusColor(
								statusData.data.status
							)} text-white border-none`}
						>
							<div className="flex items-center gap-1">
								{getStatusIcon(statusData.data.status)}
								<span className="capitalize">{statusData.data.status}</span>
							</div>
						</Badge>
					)}
				</div>
				<div className="flex items-center gap-2">
					{statusData?.data && (
						<div className="text-sm text-muted-foreground">
							Uptime: {statusData.data.uptime.toFixed(2)}%
						</div>
					)}
					<Select
						value={timeRange}
						onValueChange={(value) => setTimeRange(value)}
					>
						<SelectTrigger className="w-[140px]">
							<SelectValue placeholder="Select range" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="24">Last 24 hours</SelectItem>
							<SelectItem value="168">Last 7 days</SelectItem>
							<SelectItem value="720">Last 30 days</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</CardHeader>
			<CardContent>
				{isLoadingHealth ? (
					<div className="flex justify-center items-center h-[350px]">
						<ClipLoader size={30} color={primary} />
					</div>
				) : !hasData ? (
					<div className="flex flex-col items-center justify-center h-[350px] gap-4">
						<Server className="h-12 w-12 text-muted-foreground/30" />
						<p className="text-muted-foreground text-center">
							No system health data available for the selected period
						</p>
					</div>
				) : (
					<div className="w-full h-[350px]">
						<ResponsiveContainer width="100%" height="100%">
							<AreaChart
								data={healthData?.data}
								margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
							>
								<defs>
									<linearGradient
										id="responseTimeGradient"
										x1="0"
										y1="0"
										x2="0"
										y2="1"
									>
										<stop
											offset="5%"
											stopColor={lineChartColors.primary}
											stopOpacity={0.4}
										/>
										<stop
											offset="95%"
											stopColor={lineChartColors.primary}
											stopOpacity={0}
										/>
									</linearGradient>
									<linearGradient
										id="errorRateGradient"
										x1="0"
										y1="0"
										x2="0"
										y2="1"
									>
										<stop
											offset="5%"
											stopColor={lineChartColors.danger}
											stopOpacity={0.4}
										/>
										<stop
											offset="95%"
											stopColor={lineChartColors.danger}
											stopOpacity={0}
										/>
									</linearGradient>
									<linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
										<stop
											offset="5%"
											stopColor={lineChartColors.warning}
											stopOpacity={0.4}
										/>
										<stop
											offset="95%"
											stopColor={lineChartColors.warning}
											stopOpacity={0}
										/>
									</linearGradient>
									<linearGradient
										id="memoryGradient"
										x1="0"
										y1="0"
										x2="0"
										y2="1"
									>
										<stop
											offset="5%"
											stopColor={lineChartColors.secondary}
											stopOpacity={0.4}
										/>
										<stop
											offset="95%"
											stopColor={lineChartColors.secondary}
											stopOpacity={0}
										/>
									</linearGradient>
								</defs>
								<CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
								<XAxis
									dataKey="timestamp"
									tick={{ fontSize: 12 }}
									tickFormatter={formatTime}
									stroke="hsl(var(--foreground))"
								/>
								<YAxis
									yAxisId="left"
									tick={{ fontSize: 12 }}
									stroke="hsl(var(--foreground))"
									tickFormatter={(value) => `${value}ms`}
								/>
								<YAxis
									yAxisId="right"
									orientation="right"
									tick={{ fontSize: 12 }}
									stroke="hsl(var(--muted-foreground))"
									tickFormatter={(value) => `${value}%`}
								/>
								<Tooltip
									contentStyle={{
										backgroundColor: "hsl(var(--background))",
										border: "1px solid hsl(var(--border))",
										borderRadius: "var(--radius)",
									}}
									labelStyle={{ color: "hsl(var(--foreground))" }}
									labelFormatter={formatTooltipTime}
									formatter={(value: number, name: string) => {
										const nameMap: Record<string, string> = {
											responseTime: "Response Time",
											errorRate: "Error Rate",
											cpuUsage: "CPU Usage",
											memoryUsage: "Memory Usage",
											dbConnections: "DB Connections",
										};
										const suffix =
											name === "responseTime"
												? "ms"
												: name === "dbConnections"
												? ""
												: "%";
										return [
											`${value.toFixed(1)}${suffix}`,
											nameMap[name] || name,
										];
									}}
								/>
								<Legend
									formatter={(value: string) => {
										const nameMap: Record<string, string> = {
											responseTime: "Response Time (ms)",
											errorRate: "Error Rate (%)",
											cpuUsage: "CPU Usage (%)",
											memoryUsage: "Memory Usage (%)",
										};
										return nameMap[value] || value;
									}}
								/>

								<Area
									yAxisId="left"
									type="monotone"
									dataKey="responseTime"
									stackId="1"
									stroke={lineChartColors.primary}
									fill="url(#responseTimeGradient)"
									strokeWidth={2}
								/>
								<Area
									yAxisId="right"
									type="monotone"
									dataKey="errorRate"
									stackId="2"
									stroke={lineChartColors.danger}
									fill="url(#errorRateGradient)"
									strokeWidth={2}
								/>
								<Area
									yAxisId="right"
									type="monotone"
									dataKey="cpuUsage"
									stackId="3"
									stroke={lineChartColors.warning}
									fill="url(#cpuGradient)"
									strokeWidth={2}
								/>
								<Area
									yAxisId="right"
									type="monotone"
									dataKey="memoryUsage"
									stackId="4"
									stroke={lineChartColors.secondary}
									fill="url(#memoryGradient)"
									strokeWidth={2}
								/>
							</AreaChart>
						</ResponsiveContainer>
					</div>
				)}
			</CardContent>
		</Card>
	);
};

export default SystemHealthChart;
