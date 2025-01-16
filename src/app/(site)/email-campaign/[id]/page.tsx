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
	ArrowLeft,
	Mail,
	Users,
	CheckCircle2,
	XCircle,
	Clock,
	RefreshCcw,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { format } from "date-fns";
import { Progress } from "@/components/ui/progress";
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
import { campaignFormSchema } from "../new/page";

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

const DeliveryStatusCard = ({
	title,
	value,
	total,
	icon: Icon,
	variant = "default",
}: DeliveryStatusCardProps) => {
	const percentage = total ? Math.round((value / total) * 100) : 0;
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
	const deliveryStats = {
		sent: stats?.data?.emailsSent || 0,
		failed: stats?.data?.emailsFailed || 0,
		opened: stats?.data?.uniqueOpens || 0,
		replied: stats?.data?.totalReplies || 0,
		pending: totalRecipients - (stats?.data?.emailsSent || 0),
	};

	return (
		<Card className="p-6 w-full">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Delivery Statistics</h3>
					<p className="text-sm text-muted-foreground">
						Detailed breakdown of email delivery status
					</p>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
				<DeliveryStatusCard
					title="Successfully Sent"
					value={deliveryStats.sent}
					total={totalRecipients}
					icon={CheckCircle2}
					variant="success"
				/>
				<DeliveryStatusCard
					title="Failed Deliveries"
					value={deliveryStats.failed}
					total={totalRecipients}
					icon={XCircle}
					variant="error"
				/>
				<DeliveryStatusCard
					title="Pending Delivery"
					value={deliveryStats.pending}
					total={totalRecipients}
					icon={Clock}
					variant="warning"
				/>
			</div>

			<div className="space-y-6">
				<div className="border rounded-lg p-4">
					<h4 className="text-sm font-medium mb-4">Delivery Progress</h4>
					<div className="space-y-2">
						<div className="flex justify-between text-sm">
							<span className="text-muted-foreground">Overall Progress</span>
							<span className="font-medium">
								{deliveryStats.sent} / {totalRecipients}
							</span>
						</div>
						<div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
							<div
								className="h-full bg-primary transition-all duration-300 ease-in-out"
								style={{
									width: `${(deliveryStats.sent / totalRecipients) * 100}%`,
								}}
							/>
						</div>
					</div>
				</div>

				<div className="border rounded-lg p-4">
					<h4 className="text-sm font-medium mb-4">Recipient Engagement</h4>
					<div className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-1">
								<p className="text-sm text-muted-foreground">Opened</p>
								<p className="text-2xl font-bold">
									{((deliveryStats.opened / deliveryStats.sent) * 100).toFixed(
										1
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
									{((deliveryStats.replied / deliveryStats.sent) * 100).toFixed(
										1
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

				<div className="rounded-lg border">
					<div className="p-4 border-b">
						<h4 className="font-medium">Recent Deliveries</h4>
					</div>
					<div className="divide-y">
						{campaign.data.deliveries?.slice(0, 5).map((delivery) => (
							<div
								key={delivery.id}
								className="p-4 flex items-center justify-between"
							>
								<div className="space-y-1">
									<p className="font-medium">{delivery.recipientEmail}</p>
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
												: "secondary"
										}
									>
										{delivery.status}
									</Badge>
									<Badge
										variant={delivery.hasReplied ? "default" : "secondary"}
									>
										{delivery.hasReplied ? "Replied" : "Not Replied"}
									</Badge>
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
	const [isEditing, setIsEditing] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const {
		data: campaign,
		refetch,
		isLoading,
	} = useApiQuery<Response<EmailCampaign>>(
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
				fromEmail: campaign.data.fromEmail,
				replyToEmail: campaign.data.replyToEmail,
				senderName: campaign.data.senderName,
				stopOnReply: campaign.data.stopOnReply,
				...(campaign.data.steps && { steps: campaign.data.steps }),
			});
		}
	}, [campaign?.data, form]);

	const { mutate: updateCampaign } = useApiMutation<
		unknown,
		z.infer<typeof campaignFormSchema>,
		{ id: string }
	>((params) => `/email-campaigns/${params.id}`, "PUT", {
		onSuccess: () => {
			toast({
				title: "Campaign updated",
				description: "The campaign has been updated successfully.",
			});
			setIsEditing(false);
			refetch();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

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

	const onSubmit = (values: z.infer<typeof campaignFormSchema>) => {
		updateCampaign({
			params: { id: campaignId },
			body: values,
		});
	};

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
				title={`Campaign: ${campaign.data.name}`}
				description={`Status: ${campaign.data.status.replace(/_/g, " ")}`}
				children={
					<Button
						variant="destructive"
						onClick={() => setShowDeleteDialog(true)}
						disabled={["in_progress", "scheduled"].includes(
							campaign.data.status
						)}
					>
						Delete Campaign
					</Button>
				}
			/>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				<StatCard
					title="Total Recipients"
					value={stats?.data?.totalRecipients || 0}
					icon={Users}
					description="Target audience size"
				/>
				<StatCard
					title="Emails Sent"
					value={stats?.data?.emailsSent || 0}
					icon={Mail}
					description={
						campaign.data.status === EmailCampaignStatus.ACTIVE
							? "Emails are being sent"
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
									<p className="text-sm text-muted-foreground">From Email</p>
									<p className="font-medium">{campaign.data.fromEmail}</p>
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
