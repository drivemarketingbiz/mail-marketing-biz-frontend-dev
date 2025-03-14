"use client";

import { format } from "date-fns";
import { CheckCircle2, XCircle, Clock, PhoneOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import DeliveryStatusCard from "./deliveryStatusCard";

interface DeliveryStatisticsProps {
	campaignId: string;
	isSmsOnly?: boolean;
}

interface DeliveryStats {
	totalRecipients: number;
	emailsSent: number;
	emailsFailed: number;
	uniqueOpens: number;
	totalReplies: number;
	smsSent?: number;
	smsFailed?: number;
	smsSkipped?: number;
}

interface Delivery {
	id: string;
	recipientEmail?: string;
	recipient?: {
		phoneNumber?: string;
	};
	status: string;
	sentAt?: string;
	hasReplied?: boolean;
}

interface DeliveryStatisticsData {
	stats: DeliveryStats;
	recentDeliveries: Delivery[];
}

const DeliveryStatistics = ({
	campaignId,
	isSmsOnly,
}: DeliveryStatisticsProps) => {
	const { data, isLoading } = useApiQuery<Response<DeliveryStatisticsData>>(
		["campaign-delivery-stats", campaignId],
		`/email-campaigns/${campaignId}/delivery-stats`
	);

	if (isLoading) {
		return (
			<Card className="p-6 w-full">
				<div className="flex items-center justify-between mb-6">
					<div>
						<h3 className="text-lg font-semibold">Delivery Statistics</h3>
						<p className="text-sm text-muted-foreground">
							Detailed breakdown of {isSmsOnly ? "SMS message" : "email"}{" "}
							delivery status
						</p>
					</div>
				</div>
				<div className="space-y-6 animate-pulse">
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
						<div className="h-24 bg-muted rounded"></div>
						<div className="h-24 bg-muted rounded"></div>
						<div className="h-24 bg-muted rounded"></div>
					</div>
					<div className="h-16 bg-muted rounded"></div>
					<div className="h-48 bg-muted rounded"></div>
				</div>
			</Card>
		);
	}

	if (!data?.data) {
		return (
			<Card className="p-6 w-full">
				<div className="flex items-center justify-between mb-6">
					<div>
						<h3 className="text-lg font-semibold">Delivery Statistics</h3>
						<p className="text-sm text-muted-foreground">
							Could not load delivery statistics
						</p>
					</div>
				</div>
			</Card>
		);
	}

	const stats = data.data.stats;
	const totalRecipients = stats.totalRecipients || 0;

	// For SMS-only campaigns, we need to calculate stats differently
	const deliveryStats = {
		sent: isSmsOnly ? stats.smsSent || 0 : stats.emailsSent || 0,
		failed: isSmsOnly ? stats.smsFailed || 0 : stats.emailsFailed || 0,
		opened: stats.uniqueOpens || 0,
		replied: stats.totalReplies || 0,
		// For SMS-only campaigns, pending should be max(0, totalRecipients - sent - failed)
		pending: isSmsOnly
			? Math.max(
					0,
					totalRecipients - (stats.smsSent || 0) - (stats.smsFailed || 0)
			  )
			: Math.max(0, totalRecipients - (stats.emailsSent || 0)),
		// Count of skipped deliveries (contacts without phone numbers in SMS-only campaigns)
		skipped: isSmsOnly ? stats.smsSkipped || 0 : 0,
	};

	const calculatePercentage = (value: number, total: number) => {
		if (total === 0) return 0;
		// Cap percentage at 100% for display purposes
		return Math.min(100, (value / total) * 100).toFixed(1);
	};

	return (
		<Card className="p-6 w-full">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Delivery Statistics</h3>
					<p className="text-sm text-muted-foreground">
						Detailed breakdown of {isSmsOnly ? "SMS message" : "email"} delivery
						status
					</p>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
				<DeliveryStatusCard
					title={`Successfully Sent ${isSmsOnly ? "SMS" : "Emails"}`}
					value={deliveryStats.sent}
					total={totalRecipients}
					icon={CheckCircle2}
					variant="success"
				/>
				<DeliveryStatusCard
					title={`Failed ${isSmsOnly ? "SMS" : "Deliveries"}`}
					value={deliveryStats.failed}
					total={totalRecipients}
					icon={XCircle}
					variant="error"
				/>
				{isSmsOnly && deliveryStats.skipped > 0 ? (
					<DeliveryStatusCard
						title="Skipped (No Phone)"
						value={deliveryStats.skipped}
						total={totalRecipients + deliveryStats.skipped}
						icon={PhoneOff}
						variant="default"
					/>
				) : (
					<DeliveryStatusCard
						title="Pending Delivery"
						value={deliveryStats.pending}
						total={totalRecipients}
						icon={Clock}
						variant="warning"
					/>
				)}
			</div>

			<div className="space-y-6">
				<div className="border rounded-lg p-4">
					<h4 className="text-sm font-medium mb-4">Delivery Progress</h4>
					<div className="space-y-2">
						<div className="flex justify-between text-sm">
							<span className="text-muted-foreground">Overall Progress</span>
							<span className="font-medium">
								{calculatePercentage(deliveryStats.sent, totalRecipients)}%
							</span>
						</div>
						<div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
							<div
								className="h-full bg-primary transition-all duration-300 ease-in-out"
								style={{
									width: `${Math.min(
										100,
										(deliveryStats.sent / Math.max(1, totalRecipients)) * 100
									)}%`,
								}}
							/>
						</div>
					</div>
				</div>

				{!isSmsOnly && (
					<div className="border rounded-lg p-4">
						<h4 className="text-sm font-medium mb-4">Recipient Engagement</h4>
						<div className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-1">
									<p className="text-sm text-muted-foreground">Opened</p>
									<p className="text-2xl font-bold">
										{calculatePercentage(
											deliveryStats.opened,
											deliveryStats.sent
										)}
										%
									</p>
									<p className="text-sm text-muted-foreground">
										{deliveryStats.opened} recipients
									</p>
								</div>
								<div className="space-y-1">
									<p className="text-sm text-muted-foreground">Replied</p>
									<p className="text-2xl font-bold">
										{calculatePercentage(
											deliveryStats.replied,
											deliveryStats.sent
										)}
										%
									</p>
									<p className="text-sm text-muted-foreground">
										{deliveryStats.replied} recipients
									</p>
								</div>
							</div>
						</div>
					</div>
				)}

				<div className="rounded-lg border">
					<div className="p-4 border-b">
						<h4 className="font-medium">Recent Deliveries</h4>
					</div>
					<div className="divide-y">
						{data.data.recentDeliveries
							?.filter(
								(delivery) =>
									// For SMS-only campaigns, only show deliveries with phone numbers
									!isSmsOnly || delivery.recipient?.phoneNumber
							)
							.slice(0, 5)
							.map((delivery) => (
								<div
									key={delivery.id}
									className="p-4 flex items-center justify-between"
								>
									<div className="space-y-1">
										{isSmsOnly ? (
											<div className="flex items-center gap-2">
												<p className="font-medium">
													{delivery.recipient?.phoneNumber}
												</p>
												<Badge variant="outline">SMS</Badge>
											</div>
										) : (
											<p className="font-medium">{delivery.recipientEmail}</p>
										)}
										<p className="text-sm text-muted-foreground">
											{delivery.sentAt
												? format(
														new Date(delivery.sentAt),
														"MMM d, yyyy 'at' h:mm a"
												  )
												: "Not sent yet"}
										</p>
									</div>
									<div className="flex items-center gap-2">
										<Badge
											variant={
												delivery.status === "sent"
													? "default"
													: delivery.status === "failed"
													? "destructive"
													: delivery.status === "skipped"
													? "outline"
													: "secondary"
											}
										>
											{delivery.status}
										</Badge>
										{!isSmsOnly && (
											<Badge
												variant={delivery.hasReplied ? "default" : "secondary"}
											>
												{delivery.hasReplied ? "Replied" : "Not Replied"}
											</Badge>
										)}
									</div>
								</div>
							))}
					</div>
				</div>
			</div>
		</Card>
	);
};

export default DeliveryStatistics;
