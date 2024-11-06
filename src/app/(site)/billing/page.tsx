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
	const [isYearly, setIsYearly] = useState(false);

	const { data: activeSubscription } = useApiQuery<
		Response<SubscriptionWithPlan>
	>(["subscription"], "/billing/subscription");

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

	const plans = [
		{
			name: "Basic",
			price: isYearly ? 199 : 19,
			features: ["100 verification jobs/month", "1 user", "Basic support"],
		},
		{
			name: "Pro",
			price: isYearly ? 499 : 49,
			features: [
				"Unlimited verification jobs",
				"Unlimited users",
				"Unlimited API requests",
				"Priority support",
			],
		},
		{
			name: "Enterprise",
			price: "Custom",
			features: [
				"All Pro features",
				"Dedicated account manager",
				"Custom integrations",
				"24/7 phone support",
			],
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-6 rounded-lg">
			<PageHeader title="Billing" />

			<div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
				<Card className="md:col-span-2">
					<CardHeader>
						<CardTitle>Current Plan</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex justify-between items-center mb-4">
							<div>
								<h3 className="text-2xl font-bold">{currentPlan.name}</h3>
								<p className="text-muted-foreground">
									{currentPlan.price}
									{currentPlan.period}
								</p>
							</div>
							<div className="flex items-center gap-4">
								<div className="flex items-center space-x-2">
									<Switch
										id="yearly-billing"
										checked={isYearly}
										onCheckedChange={setIsYearly}
									/>
									<Label htmlFor="yearly-billing">
										{isYearly ? "Yearly" : "Monthly"} billing
									</Label>
								</div>
								<Button variant="outline">Change Plan</Button>
							</div>
						</div>
						<div className="space-y-2">
							{currentPlan.features.map((feature, index) => (
								<div key={index} className="flex items-center gap-2">
									<CheckIcon className="h-4 w-4 text-primary" />
									<span>{feature}</span>
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Payment Method</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex flex-col justify-between h-full">
							<div>
								<p className="font-medium">Visa ending in 1234</p>
								<p className="text-muted-foreground">Expires 12/2025</p>
							</div>
							<Button variant="outline" className="mt-4">
								Update
							</Button>
						</div>
					</CardContent>
				</Card>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
				{plans.map((plan, index) => (
					<Card
						key={index}
						className={`flex flex-col ${
							plan.name === currentPlan.name ? "border-primary" : ""
						}`}
					>
						<CardHeader>
							<CardTitle>{plan.name}</CardTitle>
						</CardHeader>
						<CardContent className="flex-grow flex flex-col">
							<div className="mb-4">
								<h3 className="text-3xl font-bold">
									{typeof plan.price === "number"
										? `$${plan.price}`
										: plan.price}
									{typeof plan.price === "number" && (
										<span className="text-lg font-normal">
											/{isYearly ? "year" : "month"}
										</span>
									)}
								</h3>
							</div>
							<div className="space-y-2 flex-grow">
								{plan.features.map((feature, featureIndex) => (
									<div key={featureIndex} className="flex items-center gap-2">
										<CheckIcon className="h-4 w-4 text-primary" />
										<span>{feature}</span>
									</div>
								))}
							</div>
							<Button
								className="mt-4"
								variant={plan.name === currentPlan.name ? "outline" : "default"}
							>
								{plan.name === currentPlan.name
									? "Current Plan"
									: "Select Plan"}
							</Button>
						</CardContent>
					</Card>
				))}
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
