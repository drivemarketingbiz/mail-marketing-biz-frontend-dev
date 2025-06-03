"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { TicketAnalytics } from "@/interfaces/ticket";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Clock, CheckCircle, TrendingUp } from "lucide-react";

export default function TicketKpiCards() {
	const { data: analyticsData, isFetching } = useApiQuery<
		Response<TicketAnalytics>
	>(["admin-tickets-analytics"], "/admin/tickets/analytics");

	const analytics = analyticsData?.data;

	const kpiCards = [
		{
			title: "Total Tickets",
			value: analytics?.totalTickets || 0,
			icon: TrendingUp,
			color: "text-blue-600",
			bgColor: "bg-blue-100",
		},
		{
			title: "Open Tickets",
			value: analytics?.openTickets || 0,
			icon: AlertTriangle,
			color: "text-red-600",
			bgColor: "bg-red-100",
		},
		{
			title: "Critical Tickets",
			value: analytics?.criticalTickets || 0,
			icon: AlertTriangle,
			color: "text-orange-600",
			bgColor: "bg-orange-100",
		},
		{
			title: "Avg Resolution Time",
			value: analytics?.averageResolutionTime
				? `${Math.round(analytics.averageResolutionTime / 3600)}h`
				: "N/A",
			icon: Clock,
			color: "text-green-600",
			bgColor: "bg-green-100",
		},
	];

	if (isFetching) {
		return (
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				{Array.from({ length: 4 }).map((_, i) => (
					<Card key={i}>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<Skeleton className="h-4 w-24" />
							<Skeleton className="h-4 w-4" />
						</CardHeader>
						<CardContent>
							<Skeleton className="h-8 w-16" />
						</CardContent>
					</Card>
				))}
			</div>
		);
	}

	return (
		<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
			{kpiCards.map((card, index) => {
				const Icon = card.icon;
				return (
					<Card key={index}>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">
								{card.title}
							</CardTitle>
							<div className={`p-2 rounded-full ${card.bgColor}`}>
								<Icon className={`h-4 w-4 ${card.color}`} />
							</div>
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">{card.value}</div>
						</CardContent>
					</Card>
				);
			})}
		</div>
	);
}
