"use client";

import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/pageheader";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import {
	EmailCampaign,
	EmailCampaignStatus,
} from "@/interfaces/email-campaign";
import { Button } from "@/components/ui/button";
import {
	Mail,
	Users,
	CheckCircle2,
	XCircle,
	Clock,
	PhoneOff,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { format } from "date-fns";
import { Separator } from "@/components/ui/separator";
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
} from "recharts";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface CampaignStats {
	totalRecipients: number;
	emailsSent: number;
	emailsFailed: number;
	openRate: number;
	clickRate: number;
	replyRate: number;
	bounceRate: number;
	totalOpens: number;
	uniqueOpens: number;
	totalClicks: number;
	uniqueClicks: number;
	totalReplies: number;
	smsSent?: number;
	smsFailed?: number;
	smsDeliveryRate?: number;
	smsSkipped?: number;
	isSmsOnly?: boolean;
}

interface DeliveryStatusCardProps {
	title: string;
	value: number;
	total: number;
	icon: React.ElementType;
	variant?: "default" | "success" | "warning" | "error";
}

interface DeliveryStatisticsProps {
	campaign: Response<EmailCampaign>;
	stats: Response<CampaignStats> | undefined;
}

const campaignFormSchema = z
	.object({
		name: z.string().min(2, "Campaign name must be at least 2 characters"),
		domain: z.string().min(1, "Please select a domain"),
		fromEmails: z
			.array(z.string().email("Invalid from email address"))
			.min(1, "At least one sender email is required"),
		toEmail: z
			.string()
			.min(1, "Please select a recipient list or enter an email"),
		replyToEmail: z.string().email("Invalid reply-to email address"),
		senderName: z.string().min(2, "Sender name must be at least 2 characters"),
		stopOnReply: z.boolean().default(true),
		scheduleType: z.enum(["scheduled", "immediate"]),
		scheduleDate: z
			.object({
				date: z.date({
					required_error: "Please select a date",
				}),
				time: z.string().min(1, "Please select a time"),
			})
			.optional(),
		dailyLimit: z.number().min(1, "Daily limit must be at least 1").optional(),
		steps: z
			.array(
				z.object({
					subject: z.string().min(1, "Subject is required"),
					body: z.string().min(10, "Body must be at least 10 characters"),
					waitDuration: z.number().min(0, "Wait duration must be 0 or greater"),
					order: z.number(),
				})
			)
			.min(1, "At least one email step is required"),
	})
	.refine(
		(data) => {
			if (data.scheduleType === "scheduled" && !data.scheduleDate) {
				return false;
			}
			return true;
		},
		{
			message: "Schedule date and time are required for scheduled campaigns",
			path: ["scheduleDate"],
		}
	)
	.refine(
		(data) => {
			if (data.scheduleType === "immediate" && !data.dailyLimit) {
				return false;
			}
			return true;
		},
		{
			message: "Daily limit is required for immediate campaigns",
			path: ["dailyLimit"],
		}
	);

const DeliveryStatusCard = ({
	title,
	value,
	total,
	icon: Icon,
	variant = "default",
}: DeliveryStatusCardProps) => {
	// Calculate percentage and cap it at 100%
	const percentage = total
		? Math.min(100, Math.round((value / total) * 100))
		: 0;
	const variants = {
		default: "text-sky-500",
		success: "text-green-500",
		warning: "text-yellow-500",
		error: "text-red-500",
	};

	return (
		<div className="flex items-center gap-4 rounded-lg border p-4">
			<Icon className={`h-8 w-8 ${variants[variant]}`} />
			<div className="space-y-1">
				<p className="text-sm text-muted-foreground">{title}</p>
				<div className="flex items-baseline gap-2">
					<p className="text-2xl font-bold">{value}</p>
					<span className="text-sm text-muted-foreground">({percentage}%)</span>
				</div>
			</div>
		</div>
	);
};

const DeliveryStatistics = ({ campaign, stats }: DeliveryStatisticsProps) => {
	const totalRecipients = stats?.data?.totalRecipients || 0;
	const isSmsOnly = campaign.data.smsOnly;

	// For SMS-only campaigns, we need to calculate stats differently
	const deliveryStats = {
		sent: isSmsOnly ? stats?.data?.smsSent || 0 : stats?.data?.emailsSent || 0,
		failed: isSmsOnly
			? stats?.data?.smsFailed || 0
			: stats?.data?.emailsFailed || 0,
		opened: stats?.data?.uniqueOpens || 0,
		replied: stats?.data?.totalReplies || 0,
		// For SMS-only campaigns, pending should be max(0, totalRecipients - sent - failed)
		pending: isSmsOnly
			? Math.max(
					0,
					totalRecipients -
						(stats?.data?.smsSent || 0) -
						(stats?.data?.smsFailed || 0)
			  )
			: Math.max(0, totalRecipients - (stats?.data?.emailsSent || 0)),
		// Count of skipped deliveries (contacts without phone numbers in SMS-only campaigns)
		skipped: isSmsOnly ? stats?.data?.smsSkipped || 0 : 0,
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
						{campaign.data.deliveries
							?.filter(
								(delivery) =>
									// For SMS-only campaigns, only show deliveries with phone numbers
									!campaign.data.smsOnly || delivery.recipient?.phoneNumber
							)
							.slice(0, 5)
							.map((delivery) => (
								<div
									key={delivery.id}
									className="p-4 flex items-center justify-between"
								>
									<div className="space-y-1">
										{campaign.data.smsOnly ? (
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
										{!campaign.data.smsOnly && (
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

export default function CampaignDetails() {
	const params = useParams();
	const router = useRouter();
	const campaignId = params.id as string;
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const { data: campaign, isLoading } = useApiQuery<Response<EmailCampaign>>(
		["campaign", campaignId],
		`/email-campaigns/${campaignId}`
	);

	const { data: stats } = useApiQuery<Response<CampaignStats>>(
		["campaign-stats", campaignId],
		`/email-campaigns/${campaignId}/stats`
	);

	const form = useForm<z.infer<typeof campaignFormSchema>>({
		resolver: zodResolver(campaignFormSchema),
	});

	useEffect(() => {
		if (campaign?.data) {
			form.reset({
				name: campaign.data.name,
				domain: campaign.data.domain,
				fromEmails: campaign.data.fromEmails,
				replyToEmail: campaign.data.replyToEmail,
				senderName: campaign.data.senderName,
				stopOnReply: campaign.data.stopOnReply,
				...(campaign.data.steps && { steps: campaign.data.steps }),
			});
		}
	}, [campaign?.data, form]);

	const { mutate: deleteCampaign, isPending: isDeleting } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/email-campaigns/${params.id}`, "DELETE", {
		onSuccess: () => {
			toast({
				title: "Campaign deleted",
				description: "The campaign has been deleted successfully.",
			});
			router.push("/email-campaign");
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const StatCard = ({
		title,
		value,
		icon: Icon,
		description = "",
	}: {
		title: string;
		value: number;
		icon: React.ElementType;
		description?: string;
	}) => (
		<Card className="p-6">
			<div className="flex items-start justify-between">
				<div>
					<p className="text-sm font-medium text-muted-foreground">{title}</p>
					<h3 className="text-2xl font-bold mt-2">{value}</h3>
					{description && (
						<p className="text-sm text-muted-foreground mt-1">{description}</p>
					)}
				</div>
				<Icon className="h-5 w-5 text-muted-foreground" />
			</div>
		</Card>
	);

	if (isLoading) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<PageHeader title="Campaign Details" />
				<div className="w-full h-full flex items-center justify-center">
					<div className="flex items-center gap-2">
						<div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
						Loading campaign details...
					</div>
				</div>
			</div>
		);
	}

	if (!campaign?.data) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<PageHeader title="Campaign Details" />
				<div className="w-full h-full flex items-center justify-center">
					Campaign not found
				</div>
			</div>
		);
	}

	return (
		<div className="w-full h-full flex flex-col items-start gap-6">
			<PageHeader
				backButton
				title={`Campaign: ${campaign.data.name}`}
				description={`Status: ${campaign.data.status.replace(/_/g, " ")}${
					campaign.data.status === EmailCampaignStatus.SCHEDULED &&
					campaign.data.scheduledFor
						? ` - Scheduled for ${format(
								new Date(campaign.data.scheduledFor),
								"MMM d, yyyy 'at' h:mm a"
						  )}`
						: ""
				}`}
			>
				{campaign.data.smsOnly && (
					<Badge variant="secondary" className="mr-2">
						SMS Only
					</Badge>
				)}
				<Button
					variant="destructive"
					onClick={() => setShowDeleteDialog(true)}
					disabled={["in_progress", "scheduled"].includes(campaign.data.status)}
				>
					Delete Campaign
				</Button>
			</PageHeader>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				<StatCard
					title="Total Recipients"
					value={stats?.data?.totalRecipients || 0}
					icon={Users}
					description="Target audience size"
				/>
				<StatCard
					title={campaign.data.smsOnly ? "Messages Sent" : "Emails Sent"}
					value={stats?.data?.emailsSent || 0}
					icon={Mail}
					description={
						campaign.data.status === EmailCampaignStatus.ACTIVE
							? campaign.data.smsOnly
								? "Messages are being sent"
								: "Emails are being sent"
							: campaign.data.smsOnly
							? "Messages have been sent"
							: "Emails have been sent"
					}
				/>
				<StatCard
					title="Open Rate"
					value={Number((stats?.data?.openRate || 0 * 100).toFixed(1))}
					icon={Mail}
					description={`${stats?.data?.uniqueOpens || 0} unique opens`}
				/>
				<StatCard
					title="Reply Rate"
					value={Number((stats?.data?.replyRate || 0 * 100).toFixed(1))}
					icon={Mail}
					description={`${stats?.data?.totalReplies || 0} total replies`}
				/>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
				<div className="space-y-4">
					<Card className=" p-6">
						<h3 className="text-lg font-semibold mb-4">Campaign Details</h3>
						<div className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<p className="text-sm text-muted-foreground">From Name</p>
									<p className="font-medium">{campaign.data.senderName}</p>
								</div>
								<div>
									<p className="text-sm text-muted-foreground">From Emails</p>
									<p className="font-medium">
										{campaign.data.fromEmails.join(", ")}
									</p>
								</div>
							</div>
							<Separator />
							<div>
								<p className="text-sm text-muted-foreground">Reply-to Email</p>
								<p className="font-medium">{campaign.data.replyToEmail}</p>
							</div>
							<Separator />
							<div>
								<p className="text-sm text-muted-foreground">Domain</p>
								<p className="font-medium">{campaign.data.domain}</p>
							</div>
							{campaign.data.smsOnly && (
								<>
									<Separator />
									<div>
										<p className="text-sm text-muted-foreground">
											Campaign Type
										</p>
										<div className="flex items-center gap-2 mt-1">
											<Badge variant="secondary">SMS Only</Badge>
											<p className="text-sm text-muted-foreground">
												Email sending is disabled for this campaign
											</p>
										</div>
									</div>
								</>
							)}
						</div>
					</Card>
					<Card className="p-6 w-full">
						<h3 className="text-lg font-semibold mb-4">Engagement Overview</h3>
						<div className="h-[300px]">
							<ResponsiveContainer width="100%" height="100%">
								<BarChart
									data={[
										{
											name: "Opens",
											total: stats?.data?.totalOpens,
											unique: stats?.data?.uniqueOpens,
										},
										{
											name: "Clicks",
											total: stats?.data?.totalClicks,
											unique: stats?.data?.uniqueClicks,
										},
										{
											name: "Replies",
											total: stats?.data?.totalReplies,
											unique: stats?.data?.totalReplies,
										},
									]}
								>
									<CartesianGrid strokeDasharray="3 3" />
									<XAxis dataKey="name" />
									<YAxis />
									<Tooltip />
									<Bar
										dataKey="total"
										fill="hsl(var(--primary))"
										name="Total"
									/>
									<Bar
										dataKey="unique"
										fill="hsl(var(--primary) / 0.5)"
										name="Unique"
									/>
								</BarChart>
							</ResponsiveContainer>
						</div>
					</Card>
					<Card className="p-6">
						<h3 className="text-lg font-semibold mb-4">Sequence Steps</h3>
						<div className="space-y-6">
							{campaign.data.steps.map((step, index) => (
								<div key={step.id} className="border rounded-lg p-4">
									<div className="flex items-center justify-between mb-4">
										<h4 className="font-medium">Step {index + 1}</h4>
										{step.smsEnabled && (
											<Badge variant="secondary">SMS Enabled</Badge>
										)}
									</div>

									<div className="space-y-4">
										<div>
											<p className="text-sm text-muted-foreground">
												Email Subject
											</p>
											<p className="font-medium">{step.subject}</p>
										</div>

										{step.smsEnabled &&
											step.smsMessages &&
											step.smsMessages.length > 0 && (
												<div>
													<p className="text-sm text-muted-foreground mb-2">
														SMS Messages
													</p>
													<div className="space-y-2">
														{step.smsMessages.map((message, messageIndex) => (
															<div
																key={message.id}
																className="bg-muted p-3 rounded-md"
															>
																<p className="text-sm text-muted-foreground mb-1">
																	Message {messageIndex + 1}
																</p>
																<p className="font-medium">{message.body}</p>
															</div>
														))}
													</div>
												</div>
											)}

										<div>
											<p className="text-sm text-muted-foreground">
												Wait Duration
											</p>
											<p className="font-medium">{step.waitDuration} hours</p>
										</div>
									</div>
								</div>
							))}
						</div>
					</Card>
				</div>

				<DeliveryStatistics campaign={campaign} stats={stats} />
			</div>

			<AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to delete this campaign?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete the
							campaign and all its data.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								deleteCampaign({
									params: { id: campaignId },
									body: {},
								});
							}}
							disabled={isDeleting}
						>
							{isDeleting ? "Deleting..." : "Delete Campaign"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
