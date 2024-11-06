"use client";

import React, { useState } from "react";
import PageHeader from "@/components/pageheader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckIcon } from "@radix-ui/react-icons";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import {
	BillingInterval,
	formatPrice,
	getBillingIntervalLabel,
	SubscriptionWithPlan,
} from "@/interfaces/billing";
import { getFeaturesList } from "@/lib/utils";
import {
	IPricingPlan,
	PricingPlanSkeleton,
} from "@/app/(landing)/_sections/pricing";
import { useRouter } from "next/navigation";
import { getCookie } from "cookies-next";

// Define the type for billing history items
type BillingHistoryItem = {
	id: string;
	date: string;
	amount: number;
	status: "paid" | "pending" | "failed";
};

// Sample billing history data
const billingHistory: BillingHistoryItem[] = [
	{ id: "1", date: "2023-05-01", amount: 49.99, status: "paid" },
	{ id: "2", date: "2023-06-01", amount: 49.99, status: "paid" },
	{ id: "3", date: "2023-07-01", amount: 49.99, status: "pending" },
];

// Define columns for the billing history table
const columns: ColumnDef<BillingHistoryItem>[] = [
	{
		accessorKey: "date",
		header: "Date",
	},
	{
		accessorKey: "amount",
		header: "Amount",
		cell: ({ row }) => <span>${row.original.amount.toFixed(2)}</span>,
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge
				className="capitalize"
				variant={
					row.original.status === "paid"
						? "default"
						: row.original.status === "pending"
						? "secondary"
						: "destructive"
				}
			>
				{row.original.status}
			</Badge>
		),
	},
];

const BillingPage: React.FC = () => {
	const router = useRouter();
	const [isYearly, setIsYearly] = useState(false);

	const { data: activeSubscription } = useApiQuery<
		Response<SubscriptionWithPlan>
	>(["subscription"], "/billing/subscription");

	const { data: plans, isFetching: isLoadingPlans } = useApiQuery<
		Response<IPricingPlan[]>
	>(["plans"], "/billing/plans");

	const currentPlan = {
		name: activeSubscription?.data.plan.name,
		price: formatPrice(activeSubscription?.data.subscription.amount ?? 0),
		period: getBillingIntervalLabel(
			activeSubscription?.data.subscription.billingInterval ??
				BillingInterval.MONTHLY
		),
		features: activeSubscription?.data.plan.features
			? getFeaturesList(activeSubscription?.data.plan.features)
			: [],
	};

	const handleUpgrade = (priceId: string) => {
		const authToken = getCookie("authToken");
		if (!authToken) {
			router.push(`/sign-in?redirect=checkout&priceId=${priceId}`);
			return;
		}
		router.push(`/checkout?priceId=${priceId}`);
	};

	return (
		<div className="w-full h-full flex flex-col items-start gap-6 rounded-lg">
			<PageHeader title="Billing" />

			<div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
				<Card className="md:col-span-2">
					<CardHeader>
						<CardTitle>Current Plan</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex flex-col md:flex-row items-start gap-6">
							<div className="flex-1 space-y-4">
								<div className="space-y-2">
									<h3 className="text-3xl font-bold">{currentPlan.name}</h3>
									<div className="flex items-baseline gap-1">
										<span className="text-2xl font-bold">
											{currentPlan.price}
										</span>
										<span className="text-muted-foreground">
											{currentPlan.period}
										</span>
									</div>
								</div>

								<div className="flex items-center gap-2">
									<Badge variant="secondary">Current Plan</Badge>
									<Badge variant="outline">
										Auto-renews {currentPlan.period}
									</Badge>
								</div>
							</div>
							<div className="flex-1 space-y-3">
								<h4 className="font-medium text-muted-foreground">
									Plan Features
								</h4>
								<div className="grid grid-cols-2 gap-2">
									{currentPlan.features.map((feature, index) => (
										<div key={index} className="flex items-center gap-2">
											<div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
												<CheckIcon className="h-4 w-4 text-primary" />
											</div>
											<span className="text-sm">{feature}</span>
										</div>
									))}
								</div>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Payment Method</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-6">
							{/* Card Info */}
							<div className="flex items-start gap-4">
								<div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										className="h-6 w-6 text-primary"
									>
										<rect width="20" height="14" x="2" y="5" rx="2" />
										<line x1="2" x2="22" y1="10" y2="10" />
									</svg>
								</div>
								<div className="space-y-1">
									<p className="font-medium">Visa ending in 1234</p>
									<p className="text-sm text-muted-foreground">
										Expires 12/2025
									</p>
									<Badge variant="outline" className="mt-2">
										Default Payment Method
									</Badge>
								</div>
							</div>

							{/* Action Buttons */}
							<div className="flex flex-col gap-2 pt-4 border-t">
								<Button variant="outline" className="w-full justify-start">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										className="mr-2 h-4 w-4"
									>
										<path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14" />
										<path d="M16.5 9.4 7.55 4.24" />
										<polyline points="3.29 7 12 12 20.71 7" />
										<line x1="12" x2="12" y1="22" y2="12" />
										<circle cx="18.5" cy="15.5" r="2.5" />
										<path d="M20.27 17.27 22 19" />
									</svg>
									Update Payment Method
								</Button>
								<Button variant="outline" className="w-full justify-start">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										className="mr-2 h-4 w-4"
									>
										<rect width="20" height="14" x="2" y="5" rx="2" />
										<line x1="2" x2="22" y1="10" y2="10" />
										<path d="M7 15h.01" />
										<path d="M11 15h2" />
									</svg>
									Add New Card
								</Button>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			<div className="flex items-center gap-4 w-full">
				<div className="flex items-center gap-2">
					<Switch
						checked={isYearly}
						onCheckedChange={setIsYearly}
						id="billing-period"
					/>
					<Label htmlFor="billing-period">Annual billing</Label>
				</div>
				<Badge variant="secondary">Save 10% with annual billing</Badge>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full">
				{isLoadingPlans ? (
					<>
						{[...Array(4)].map((_, index) => (
							<PricingPlanSkeleton key={index} />
						))}
					</>
				) : (
					plans?.data?.map((plan) => (
						<Card
							key={plan.name}
							className={`flex flex-col ${
								plan.name === currentPlan.name ? "border-primary" : ""
							}`}
						>
							<CardHeader>
								<CardTitle className="flex items-center justify-between">
									{plan.name}
									{plan.popular && (
										<Badge variant="secondary">Most Popular</Badge>
									)}
								</CardTitle>
								<div className="mt-4">
									<div className="flex items-baseline gap-1">
										<span className="text-3xl font-bold">
											{formatPrice(
												isYearly ? plan.yearlyPrice : plan.monthlyPrice
											)}
										</span>
										<span className="text-muted-foreground">
											{isYearly ? "/year" : "/month"}
										</span>
									</div>
									{isYearly && (
										<p className="text-sm text-muted-foreground mt-1">
											{formatPrice(
												(plan.monthlyPrice * 12 - plan.yearlyPrice) / 12
											)}{" "}
											savings/month
										</p>
									)}
								</div>
							</CardHeader>
							<CardContent className="flex-grow flex flex-col">
								<div className="space-y-4 flex-grow">
									<div className="space-y-2">
										{getFeaturesList(plan.features).map((feature, index) => (
											<div key={index} className="flex items-center gap-2">
												<div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
													<CheckIcon className="h-3 w-3 text-primary" />
												</div>
												<span className="text-sm">{feature}</span>
											</div>
										))}
									</div>
								</div>
								<Button
									className="w-full mt-6"
									variant={
										plan.name === currentPlan.name ? "outline" : "default"
									}
									disabled={plan.name === currentPlan.name}
									onClick={() =>
										handleUpgrade(
											isYearly ? plan.yearlyPriceId : plan.monthlyPriceId
										)
									}
								>
									{plan.name === currentPlan.name ? (
										"Current Plan"
									) : (
										<>
											{currentPlan.name ? "Upgrade to " : "Get "}
											{plan.name}
										</>
									)}
								</Button>
							</CardContent>
						</Card>
					))
				)}
			</div>

			<DataTable
				title="Billing History"
				columns={columns}
				data={billingHistory}
				filterComponent={null}
			/>
		</div>
	);
};

export default BillingPage;
