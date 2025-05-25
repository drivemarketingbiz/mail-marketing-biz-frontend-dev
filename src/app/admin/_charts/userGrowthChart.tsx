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
	Area,
	AreaChart,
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
import { TrendingUp, Users } from "lucide-react";

interface UserGrowthData {
	date: string;
	newUsers: number;
	totalUsers: number;
}

const UserGrowthChart = () => {
	const [timeRange, setTimeRange] = useState<string>("30");
	const { primary, secondary, gradients } = useChartColors();

	const { data: userGrowthData, isFetching: isLoading } = useApiQuery<
		Response<UserGrowthData[]>
	>(
		["admin-user-growth", timeRange],
		`/admin/analytics/user-growth?days=${timeRange}`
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

	const hasData = userGrowthData?.data && userGrowthData.data.length > 0;

	return (
		<Card className="w-full h-full">
			<CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
				<div className="flex items-center gap-2">
					<TrendingUp className="h-5 w-5 text-primary" />
					<CardTitle>User Growth</CardTitle>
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
						<SelectItem value="365">Last year</SelectItem>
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
						<Users className="h-12 w-12 text-muted-foreground/30" />
						<p className="text-muted-foreground text-center">
							No user growth data available for the selected period
						</p>
					</div>
				) : (
					<div className="w-full h-[300px]">
						<ResponsiveContainer width="100%" height="100%">
							<AreaChart data={userGrowthData?.data}>
								<defs>
									<linearGradient id="userGrowthGradient" x1="0" y1="0" x2="0" y2="1">
										<stop
											offset="5%"
											stopColor={primary}
											stopOpacity={0.3}
										/>
										<stop
											offset="95%"
											stopColor={primary}
											stopOpacity={0}
										/>
									</linearGradient>
									<linearGradient id="totalUsersGradient" x1="0" y1="0" x2="0" y2="1">
										<stop
											offset="5%"
											stopColor={secondary}
											stopOpacity={0.2}
										/>
										<stop
											offset="95%"
											stopColor={secondary}
											stopOpacity={0}
										/>
									</linearGradient>
								</defs>
								<CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
								<XAxis
									dataKey="date"
									tick={{ fontSize: 12 }}
									tickFormatter={formatDate}
									stroke="hsl(var(--foreground))"
								/>
								<YAxis
									yAxisId="left"
									tick={{ fontSize: 12 }}
									stroke="hsl(var(--foreground))"
								/>
								<YAxis
									yAxisId="right"
									orientation="right"
									tick={{ fontSize: 12 }}
									stroke="hsl(var(--muted-foreground))"
								/>
								<Tooltip
									contentStyle={{
										backgroundColor: "hsl(var(--background))",
										border: "1px solid hsl(var(--border))",
										borderRadius: "var(--radius)",
									}}
									labelStyle={{ color: "hsl(var(--foreground))" }}
									labelFormatter={formatTooltipDate}
									formatter={(value: number, name: string) => [
										value.toLocaleString(),
										name === "newUsers" ? "New Users" : "Total Users"
									]}
								/>
								<Area
									yAxisId="right"
									type="monotone"
									dataKey="totalUsers"
									stroke={secondary}
									fill="url(#totalUsersGradient)"
									strokeWidth={1}
									strokeDasharray="5 5"
								/>
								<Area
									yAxisId="left"
									type="monotone"
									dataKey="newUsers"
									stroke={primary}
									fill="url(#userGrowthGradient)"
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

export default UserGrowthChart; 