"use client";

import { useApiQuery } from "@/hooks/useApi";
import { Card, CardContent } from "@/components/ui/card";
import {
	Users,
	UsersIcon,
	Activity,
	TrendingUp,
	Calendar,
	AlertTriangle,
} from "lucide-react";
import { Response } from "@/interfaces/response";

interface AdminStats {
	totalUsers: number;
	totalTeams: number;
	totalEmailCampaigns: number;
	totalScrapingJobs: number;
	activeUsers: number;
	suspendedUsers: number;
	newUsersThisMonth: number;
}

export default function AdminDashboard() {
	const { data: statsData, isLoading: statsLoading } = useApiQuery<
		Response<AdminStats>
	>(["admin-stats"], "/admin/stats");

	const stats = statsData;

	const statCards = [
		{
			title: "Total Users",
			value: stats?.data?.totalUsers || 0,
			icon: Users,
			color: "text-blue-600",
			bgColor: "bg-blue-50",
		},
		{
			title: "Active Users",
			value: stats?.data?.activeUsers || 0,
			icon: Users,
			color: "text-green-600",
			bgColor: "bg-green-50",
		},
		{
			title: "Total Teams",
			value: stats?.data?.totalTeams || 0,
			icon: UsersIcon,
			color: "text-purple-600",
			bgColor: "bg-purple-50",
		},
		{
			title: "Email Campaigns",
			value: stats?.data?.totalEmailCampaigns || 0,
			icon: Activity,
			color: "text-orange-600",
			bgColor: "bg-orange-50",
		},
		{
			title: "Scraping Jobs",
			value: stats?.data?.totalScrapingJobs || 0,
			icon: TrendingUp,
			color: "text-indigo-600",
			bgColor: "bg-indigo-50",
		},
		{
			title: "New Users This Month",
			value: stats?.data?.newUsersThisMonth || 0,
			icon: Calendar,
			color: "text-emerald-600",
			bgColor: "bg-emerald-50",
		},
	];

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
				<p className="text-gray-600">System overview and key metrics</p>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{statCards.map((stat, index) => (
					<Card key={index}>
						<CardContent className="p-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm font-medium text-gray-600">
										{stat.title}
									</p>
									<p className="text-2xl font-bold text-gray-900 mt-1">
										{statsLoading ? "..." : stat.value.toLocaleString()}
									</p>
								</div>
								<div className={`p-3 rounded-full ${stat.bgColor}`}>
									<stat.icon className={`h-6 w-6 ${stat.color}`} />
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{stats && stats.data.suspendedUsers > 0 && (
				<Card className="border-orange-200 bg-orange-50">
					<CardContent className="p-6">
						<div className="flex items-center space-x-3">
							<AlertTriangle className="h-6 w-6 text-orange-600" />
							<div>
								<h3 className="text-lg font-semibold text-orange-900">
									Suspended Users Alert
								</h3>
								<p className="text-orange-700">
									There are {stats.data.suspendedUsers} suspended user accounts
									that may need attention.
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
