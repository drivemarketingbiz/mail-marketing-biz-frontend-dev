"use client";

import { useApiQuery } from "@/hooks/useApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
	BarChart3,
	TrendingUp,
	Clock,
	AlertTriangle,
	Activity,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketSeverity, type TicketAnalytics } from "@/interfaces/ticket";
import { Response } from "@/interfaces/response";

interface TicketAnalyticsProps {
	showFullDashboard?: boolean;
}

const getSeverityBadge = (severity: string, count: number) => {
	const severityConfig = {
		[TicketSeverity.LOW]: {
			label: "Low",
			className: "bg-blue-100 text-blue-700 border-blue-200",
			icon: "🔵",
		},
		[TicketSeverity.MEDIUM]: {
			label: "Medium",
			className: "bg-yellow-100 text-yellow-700 border-yellow-200",
			icon: "🟡",
		},
		[TicketSeverity.HIGH]: {
			label: "High",
			className: "bg-orange-100 text-orange-700 border-orange-200",
			icon: "🟠",
		},
		[TicketSeverity.CRITICAL]: {
			label: "Critical",
			className: "bg-red-100 text-red-700 border-red-200",
			icon: "🔴",
		},
	};

	const config =
		severityConfig[severity as TicketSeverity] ||
		severityConfig[TicketSeverity.LOW];

	return (
		<div className="flex items-center justify-between p-3 rounded-lg border">
			<div className="flex items-center gap-2">
				<span className="text-lg">{config.icon}</span>
				<span className="font-medium">{config.label}</span>
			</div>
			<Badge className={config.className}>{count}</Badge>
		</div>
	);
};

const formatDuration = (hours: number) => {
	if (hours < 24) {
		return `${Math.round(hours)}h`;
	}
	const days = Math.floor(hours / 24);
	const remainingHours = Math.round(hours % 24);
	return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
};

export default function TicketAnalytics({
	showFullDashboard = false,
}: TicketAnalyticsProps) {
	const { data: analyticsData, isLoading: isLoadingAnalytics } = useApiQuery<
		Response<TicketAnalytics>
	>(["ticket-analytics"], "/tickets/analytics", {
		refetchOnWindowFocus: false,
	});

	const analytics = analyticsData?.data;

	if (isLoadingAnalytics) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<BarChart3 className="h-5 w-5 text-primary" />
						<span>Ticket Analytics</span>
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<Skeleton className="h-20 w-full" />
					<Skeleton className="h-20 w-full" />
					<Skeleton className="h-20 w-full" />
				</CardContent>
			</Card>
		);
	}

	if (!analytics) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<BarChart3 className="h-5 w-5 text-primary" />
						<span>Ticket Analytics</span>
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="text-center py-8">
						<Activity className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
						<p className="text-sm text-muted-foreground">
							No analytics data available
						</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<div className="space-y-6">
			{/* Key Metrics */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<BarChart3 className="h-5 w-5 text-primary" />
						<span>Ticket Overview</span>
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
						<div className="text-center p-4 rounded-lg bg-muted/50">
							<div className="flex items-center justify-center mb-2">
								<Activity className="h-6 w-6 text-blue-500" />
							</div>
							<div className="text-2xl font-bold text-foreground">
								{analytics.totalTickets}
							</div>
							<div className="text-sm text-muted-foreground">Total Tickets</div>
						</div>

						<div className="text-center p-4 rounded-lg bg-muted/50">
							<div className="flex items-center justify-center mb-2">
								<AlertTriangle className="h-6 w-6 text-orange-500" />
							</div>
							<div className="text-2xl font-bold text-foreground">
								{analytics.openTickets}
							</div>
							<div className="text-sm text-muted-foreground">Open Tickets</div>
						</div>

						<div className="text-center p-4 rounded-lg bg-muted/50">
							<div className="flex items-center justify-center mb-2">
								<AlertTriangle className="h-6 w-6 text-red-500" />
							</div>
							<div className="text-2xl font-bold text-foreground">
								{analytics.criticalTickets}
							</div>
							<div className="text-sm text-muted-foreground">Critical</div>
						</div>

						<div className="text-center p-4 rounded-lg bg-muted/50">
							<div className="flex items-center justify-center mb-2">
								<Clock className="h-6 w-6 text-green-500" />
							</div>
							<div className="text-2xl font-bold text-foreground">
								{formatDuration(analytics.averageResolutionTime)}
							</div>
							<div className="text-sm text-muted-foreground">
								Avg Resolution
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{showFullDashboard && (
				<>
					{/* Severity Distribution */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<TrendingUp className="h-5 w-5 text-primary" />
								<span>Severity Distribution</span>
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{Object.entries(analytics.severityDistribution).map(
								([severity, count]) => (
									<div key={severity}>{getSeverityBadge(severity, count)}</div>
								)
							)}
						</CardContent>
					</Card>

					{/* Top Categories */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<BarChart3 className="h-5 w-5 text-primary" />
								<span>Top Issue Categories</span>
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{analytics.topCategories.slice(0, 5).map((category, index) => (
								<div
									key={category.category}
									className="flex items-center justify-between p-3 rounded-lg border"
								>
									<div className="flex items-center gap-3">
										<div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
											{index + 1}
										</div>
										<span className="font-medium capitalize">
											{category.category.replace(/_/g, " ")}
										</span>
									</div>
									<Badge variant="outline">{category.count}</Badge>
								</div>
							))}
						</CardContent>
					</Card>

					{/* Trend Data */}
					{analytics.trendData.length > 0 && (
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<TrendingUp className="h-5 w-5 text-primary" />
									<span>Ticket Trends (Last 30 Days)</span>
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="grid grid-cols-7 gap-2">
									{analytics.trendData.slice(-7).map((data, index) => (
										<div key={data.date} className="text-center">
											<div className="text-xs text-muted-foreground mb-1">
												{new Date(data.date).toLocaleDateString("en-US", {
													weekday: "short",
												})}
											</div>
											<div className="h-20 bg-muted/50 rounded flex items-end justify-center">
												<div
													className="bg-primary w-full rounded-b transition-all"
													style={{
														height: `${Math.max(
															(data.count /
																Math.max(
																	...analytics.trendData.map((d) => d.count)
																)) *
																100,
															10
														)}%`,
													}}
												/>
											</div>
											<div className="text-xs font-medium mt-1">
												{data.count}
											</div>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					)}
				</>
			)}
		</div>
	);
}
