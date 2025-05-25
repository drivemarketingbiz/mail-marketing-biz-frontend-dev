"use client";

import React from "react";
import {
	PieChart,
	Pie,
	Cell,
	ResponsiveContainer,
	Tooltip,
	Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipLoader } from "react-spinners";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useChartColorPalette, useChartColors } from "@/hooks/use-chart-colors";
import { Users, Shield, UserX } from "lucide-react";

interface UserDistributionData {
	roleDistribution: {
		user: number;
		admin: number;
		super_admin: number;
	};
	statusDistribution: {
		active: number;
		suspended: number;
	};
}

const UserDistributionChart = () => {
	const { primary } = useChartColors();
	const roleColors = useChartColorPalette(3);
	const statusColors = useChartColorPalette(2);

	const { data: distributionData, isFetching: isLoading } = useApiQuery<
		Response<UserDistributionData>
	>(["admin-user-distribution"], "/admin/analytics/user-distribution");

	const roleData = distributionData?.data?.roleDistribution
		? [
				{
					name: "Regular Users",
					value: distributionData.data.roleDistribution.user,
					color: roleColors[0],
				},
				{
					name: "Admins",
					value: distributionData.data.roleDistribution.admin,
					color: roleColors[1],
				},
				{
					name: "Super Admins",
					value: distributionData.data.roleDistribution.super_admin,
					color: roleColors[2],
				},
		  ].filter((item) => item.value > 0)
		: [];

	const statusData = distributionData?.data?.statusDistribution
		? [
				{
					name: "Active Users",
					value: distributionData.data.statusDistribution.active,
					color: statusColors[0],
				},
				{
					name: "Suspended Users",
					value: distributionData.data.statusDistribution.suspended,
					color: statusColors[1],
				},
		  ].filter((item) => item.value > 0)
		: [];

	const hasRoleData = roleData.length > 0;
	const hasStatusData = statusData.length > 0;

	const renderCustomizedLabel = (entry: any) => {
		const { cx, cy, midAngle, innerRadius, outerRadius, percent } = entry;
		const RADIAN = Math.PI / 180;
		const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
		const x = cx + radius * Math.cos(-midAngle * RADIAN);
		const y = cy + radius * Math.sin(-midAngle * RADIAN);

		if (percent < 0.05) return null; // Don't show label for very small segments

		return (
			<text
				x={x}
				y={y}
				fill="white"
				textAnchor={x > cx ? "start" : "end"}
				dominantBaseline="central"
				fontSize={12}
				fontWeight="bold"
			>
				{`${(percent * 100).toFixed(0)}%`}
			</text>
		);
	};

	return (
		<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
			{/* User Roles Distribution */}
			<Card className="w-full h-full">
				<CardHeader>
					<div className="flex items-center gap-2">
						<Shield className="h-5 w-5 text-primary" />
						<CardTitle>User Roles</CardTitle>
					</div>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="flex justify-center items-center h-[250px]">
							<ClipLoader size={30} color={primary} />
						</div>
					) : !hasRoleData ? (
						<div className="flex flex-col items-center justify-center h-[250px] gap-4">
							<Shield className="h-12 w-12 text-muted-foreground/30" />
							<p className="text-muted-foreground text-center text-sm">
								No user role data available
							</p>
						</div>
					) : (
						<div className="w-full h-[250px]">
							<ResponsiveContainer width="100%" height="100%">
								<PieChart>
									<Pie
										data={roleData}
										cx="50%"
										cy="50%"
										labelLine={false}
										label={renderCustomizedLabel}
										outerRadius={80}
										fill="#8884d8"
										dataKey="value"
									>
										{roleData.map((entry, index) => (
											<Cell key={`cell-${index}`} fill={entry.color} />
										))}
									</Pie>
									<Tooltip
										contentStyle={{
											backgroundColor: "hsl(var(--background))",
											border: "1px solid hsl(var(--border))",
											borderRadius: "var(--radius)",
										}}
										formatter={(value: number, name: string) => [
											value.toLocaleString(),
											name,
										]}
									/>
									<Legend
										verticalAlign="bottom"
										height={36}
										formatter={(value, entry: any) => (
											<span style={{ color: entry.color }}>{value}</span>
										)}
									/>
								</PieChart>
							</ResponsiveContainer>
						</div>
					)}
				</CardContent>
			</Card>

			{/* User Status Distribution */}
			<Card className="w-full h-full">
				<CardHeader>
					<div className="flex items-center gap-2">
						<Users className="h-5 w-5 text-primary" />
						<CardTitle>User Status</CardTitle>
					</div>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="flex justify-center items-center h-[250px]">
							<ClipLoader size={30} color={primary} />
						</div>
					) : !hasStatusData ? (
						<div className="flex flex-col items-center justify-center h-[250px] gap-4">
							<UserX className="h-12 w-12 text-muted-foreground/30" />
							<p className="text-muted-foreground text-center text-sm">
								No user status data available
							</p>
						</div>
					) : (
						<div className="w-full h-[250px]">
							<ResponsiveContainer width="100%" height="100%">
								<PieChart>
									<Pie
										data={statusData}
										cx="50%"
										cy="50%"
										labelLine={false}
										label={renderCustomizedLabel}
										outerRadius={80}
										fill="#8884d8"
										dataKey="value"
									>
										{statusData.map((entry, index) => (
											<Cell key={`cell-${index}`} fill={entry.color} />
										))}
									</Pie>
									<Tooltip
										contentStyle={{
											backgroundColor: "hsl(var(--background))",
											border: "1px solid hsl(var(--border))",
											borderRadius: "var(--radius)",
										}}
										formatter={(value: number, name: string) => [
											value.toLocaleString(),
											name,
										]}
									/>
									<Legend
										verticalAlign="bottom"
										height={36}
										formatter={(value, entry: any) => (
											<span style={{ color: entry.color }}>{value}</span>
										)}
									/>
								</PieChart>
							</ResponsiveContainer>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
};

export default UserDistributionChart;
