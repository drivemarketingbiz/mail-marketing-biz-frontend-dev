"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { SubscriptionStats } from "@/interfaces/admin";
import { formatPrice } from "@/interfaces/billing";
import {
	CreditCard,
	Users,
	DollarSign,
	TrendingUp,
	Calendar,
	AlertTriangle,
} from "lucide-react";

const SubscriptionKpiCards = () => {
	const { data: statsData, isFetching } = useApiQuery<
		Response<SubscriptionStats>
	>(["admin-subscription-stats"], "/admin/subscriptions/stats");

	const stats = statsData?.data;

	if (isFetching || !stats) {
		return (
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				{Array.from({ length: 6 }).map((_, index) => (
					<Card key={index}>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<Skeleton className="h-4 w-[100px]" />
							<Skeleton className="h-4 w-4" />
						</CardHeader>
						<CardContent>
							<Skeleton className="h-8 w-[80px] mb-2" />
							<Skeleton className="h-3 w-[120px]" />
						</CardContent>
					</Card>
				))}
			</div>
		);
	}

	const kpiCards = [
		{
			title: "Total Subscriptions",
			value: stats.totalSubscriptions.toLocaleString(),
			description: "All subscription records",
			icon: Users,
			color: "text-blue-600",
		},
		{
			title: "Active Subscriptions",
			value: stats.activeSubscriptions.toLocaleString(),
			description: `${(
				(stats.activeSubscriptions / Math.max(stats.totalSubscriptions, 1)) *
				100
			).toFixed(1)}% of total`,
			icon: CreditCard,
			color: "text-green-600",
		},
		{
			title: "Monthly Revenue",
			value: formatPrice(stats.monthlyRevenue),
			description: "From monthly subscriptions",
			icon: DollarSign,
			color: "text-green-600",
		},
		{
			title: "Yearly Revenue",
			value: formatPrice(stats.yearlyRevenue),
			description: "From yearly subscriptions",
			icon: TrendingUp,
			color: "text-blue-600",
		},
		{
			title: "Past Due",
			value: stats.pastDueSubscriptions.toLocaleString(),
			description: "Requires attention",
			icon: AlertTriangle,
			color: "text-red-600",
		},
		{
			title: "Paid vs Free",
			value: `${stats.paidSubscriptions}/${stats.freeSubscriptions}`,
			description: "Paid / Free subscriptions",
			icon: Calendar,
			color: "text-purple-600",
		},
	];

	return (
		<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
			{kpiCards.map((card, index) => {
				const IconComponent = card.icon;
				return (
					<Card key={index}>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">
								{card.title}
							</CardTitle>
							<IconComponent className={`h-4 w-4 ${card.color}`} />
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">{card.value}</div>
							<p className="text-xs text-muted-foreground">
								{card.description}
							</p>
						</CardContent>
					</Card>
				);
			})}
		</div>
	);
};

export default SubscriptionKpiCards;
