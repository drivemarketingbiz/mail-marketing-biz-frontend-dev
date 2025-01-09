"use client";

import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/pageheader";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { EmailCampaign } from "@/interfaces/email-campaign";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Editor } from "@/components/editor";
import { Switch } from "@/components/ui/switch";
import { useState, useEffect } from "react";
import { format } from "date-fns";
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
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { EmailDelivery } from "@/interfaces/email-campaign";

const campaignFormSchema = z.object({
	name: z.string().min(2, "Campaign name must be at least 2 characters"),
	domain: z.string().min(2, "Domain is required"),
	fromEmail: z.string().email("Invalid from email address"),
	replyToEmail: z.string().email("Invalid reply-to email address"),
	senderName: z.string().min(2, "Sender name must be at least 2 characters"),
	stopOnReply: z.boolean(),
	steps: z
		.array(
			z.object({
				subject: z.string().min(1, "Subject is required"),
				body: z.string().min(10, "Body must be at least 10 characters"),
				waitDuration: z.number().min(0, "Wait duration must be 0 or greater"),
				order: z.number(),
			})
		)
		.optional(),
});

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

	const { mutate: updateCampaign, isPending: isUpdating } = useApiMutation<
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

	const deliveryColumns: ColumnDef<EmailDelivery>[] = [
		{
			accessorKey: "recipientEmail",
			header: "Recipient",
		},
		{
			accessorKey: "status",
			header: "Status",
			cell: ({ row }) => (
				<Badge
					variant={
						row.original.status === "sent"
							? "secondary"
							: row.original.status === "failed"
							? "destructive"
							: "outline"
					}
				>
					{row.original.status}
				</Badge>
			),
		},
		{
			accessorKey: "sentAt",
			header: "Sent At",
			cell: ({ row }) =>
				row.original.sentAt
					? format(new Date(row.original.sentAt), "PPP p")
					: "-",
		},
		{
			accessorKey: "hasReplied",
			header: "Reply Status",
			cell: ({ row }) => (
				<Badge variant={row.original.hasReplied ? "default" : "outline"}>
					{row.original.hasReplied ? "Replied" : "No Reply"}
				</Badge>
			),
		},
		{
			accessorKey: "nextStepScheduledFor",
			header: "Next Step",
			cell: ({ row }) =>
				row.original.nextStepScheduledFor && !row.original.sequenceStopped
					? format(new Date(row.original.nextStepScheduledFor), "PPP p")
					: "-",
		},
	];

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
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<PageHeader
				title={`Campaign: ${campaign.data.name}`}
				description={`Status: ${campaign.data.status.replace(/_/g, " ")}`}
			/>

			<div className="w-full flex items-center justify-between">
				<Button variant="ghost" className="gap-2" onClick={() => router.back()}>
					<ArrowLeft className="h-4 w-4" />
					Back to Campaigns
				</Button>
				<div className="flex gap-2">
					{!isEditing && campaign.data.status === "draft" && (
						<Button onClick={() => setIsEditing(true)}>Edit Campaign</Button>
					)}
					<Button
						variant="destructive"
						onClick={() => setShowDeleteDialog(true)}
						disabled={["in_progress", "scheduled"].includes(
							campaign.data.status
						)}
					>
						Delete Campaign
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
				<div className="lg:col-span-2">
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
							<Card className="p-6">
								<h3 className="text-lg font-semibold mb-4">Campaign Details</h3>
								<div className="space-y-4">
									<FormField
										control={form.control}
										name="name"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Campaign Name</FormLabel>
												<FormControl>
													<Input
														placeholder="Enter campaign name"
														{...field}
														disabled={!isEditing}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<div className="grid grid-cols-2 gap-4">
										<FormField
											control={form.control}
											name="senderName"
											render={({ field }) => (
												<FormItem>
													<FormLabel>Sender Name</FormLabel>
													<FormControl>
														<Input
															placeholder="John Doe"
															{...field}
															disabled={!isEditing}
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name="fromEmail"
											render={({ field }) => (
												<FormItem>
													<FormLabel>From Email</FormLabel>
													<FormControl>
														<Input
															placeholder="from@example.com"
															{...field}
															disabled={!isEditing}
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
									</div>

									<FormField
										control={form.control}
										name="replyToEmail"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Reply-to Email</FormLabel>
												<FormControl>
													<Input
														placeholder="reply@example.com"
														{...field}
														disabled={!isEditing}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="stopOnReply"
										render={({ field }) => (
											<FormItem className="flex items-center space-x-2">
												<FormControl>
													<Switch
														checked={field.value}
														onCheckedChange={field.onChange}
														disabled={!isEditing}
													/>
												</FormControl>
												<FormLabel>
													Stop sequence if recipient replies
												</FormLabel>
											</FormItem>
										)}
									/>

									<div className="grid grid-cols-2 gap-4">
										<FormField
											control={form.control}
											name="domain"
											render={({ field }) => (
												<FormItem>
													<FormLabel>Domain</FormLabel>
													<FormControl>
														<Input
															placeholder="example.com"
															{...field}
															disabled={!isEditing}
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
									</div>
								</div>
							</Card>

							{campaign.data.steps && campaign.data.steps.length > 0 && (
								<Card className="p-6">
									<h3 className="text-lg font-semibold mb-4">Email Sequence</h3>
									<div className="space-y-6">
										{campaign.data.steps.map((step, index) => (
											<Card key={index} className="p-4">
												<h4 className="font-medium mb-4">Email {index + 1}</h4>
												<div className="space-y-4">
													{index > 0 && (
														<FormField
															control={form.control}
															name={`steps.${index}.waitDuration`}
															render={({ field }) => (
																<FormItem>
																	<FormLabel>Wait Duration (hours)</FormLabel>
																	<FormControl>
																		<Input
																			type="number"
																			min="0"
																			{...field}
																			disabled={!isEditing}
																		/>
																	</FormControl>
																	<FormMessage />
																</FormItem>
															)}
														/>
													)}

													<FormField
														control={form.control}
														name={`steps.${index}.subject`}
														render={({ field }) => (
															<FormItem>
																<FormLabel>Subject</FormLabel>
																<FormControl>
																	<Input {...field} disabled={!isEditing} />
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>

													<FormField
														control={form.control}
														name={`steps.${index}.body`}
														render={({ field }) => (
															<FormItem>
																<FormLabel>Email Body</FormLabel>
																<FormControl>
																	<Editor
																		value={field.value}
																		onChange={field.onChange}
																		placeholder="Enter email content"
																	/>
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>
												</div>
											</Card>
										))}
									</div>
								</Card>
							)}

							{isEditing && (
								<div className="flex justify-end space-x-4">
									<Button
										variant="outline"
										onClick={() => setIsEditing(false)}
										type="button"
									>
										Cancel
									</Button>
									<Button type="submit" loading={isUpdating}>
										Save Changes
									</Button>
								</div>
							)}
						</form>
					</Form>
				</div>

				<div className="lg:col-span-1">
					<Card className="p-6 sticky top-6">
						<h3 className="text-lg font-semibold mb-4">Campaign Status</h3>
						<div className="space-y-4">
							<div className="flex items-center justify-between w-full">
								<p className="text-sm text-muted-foreground">Status</p>
								<Badge
									variant={
										campaign.data.status === "completed"
											? "default"
											: campaign.data.status === "active"
											? "secondary"
											: campaign.data.status === "failed"
											? "destructive"
											: campaign.data.status === "scheduled"
											? "secondary"
											: "outline"
									}
									className="mt-1"
								>
									{campaign.data.status.replace(/_/g, " ")}
								</Badge>
							</div>

							{campaign.data.errorMessage && (
								<div>
									<p className="text-sm text-muted-foreground">Error Message</p>
									<p className="font-medium text-destructive">
										{campaign.data.errorMessage}
									</p>
								</div>
							)}

							{campaign.data.scheduledFor && (
								<div>
									<p className="text-sm text-muted-foreground">Scheduled For</p>
									<p className="font-medium">
										{campaign.data.scheduledFor
											? format(new Date(campaign.data.scheduledFor), "PPP p")
											: "-"}
									</p>
								</div>
							)}

							<div>
								<p className="text-sm text-muted-foreground">Progress</p>
								<div className="space-y-2">
									<div className="flex justify-between items-center">
										<span className="text-sm">Sent</span>
										<span className="font-medium">
											{campaign.data.emailsSent} /{" "}
											{campaign.data.totalRecipients}
										</span>
									</div>
									<Progress
										value={
											(campaign.data.emailsSent /
												campaign.data.totalRecipients) *
											100
										}
									/>
								</div>
							</div>

							<div>
								<p className="text-sm text-muted-foreground">Failed Emails</p>
								<p className="font-medium">{campaign.data.emailsFailed}</p>
							</div>

							<Separator />

							<div>
								<p className="text-sm text-muted-foreground">
									Scraping Job Details
								</p>
								<div className="mt-2 space-y-2">
									<div className="flex justify-between">
										<span className="text-sm">Source</span>
										<span className="font-medium capitalize">
											{campaign.data.scrapingJob.type}
										</span>
									</div>
									<div className="flex justify-between">
										<span className="text-sm">Total Contacts</span>
										<span className="font-medium">
											{campaign.data.scrapingJob.contactsScraped}
										</span>
									</div>
									<div className="flex justify-between">
										<span className="text-sm">Verified Emails</span>
										<span className="font-medium">
											{campaign.data.scrapingJob.verifiedEmails} /{" "}
											{campaign.data.scrapingJob.emailsCollected}
										</span>
									</div>
								</div>
							</div>

							<Separator />

							<div>
								<p className="text-sm text-muted-foreground">Created At</p>
								<p className="font-medium">
									{format(new Date(campaign.data.createdAt), "PPP")}
								</p>
							</div>
						</div>
					</Card>
				</div>
			</div>

			<Card className="p-6 mt-6">
				<h3 className="text-lg font-semibold mb-4">Delivery Statistics</h3>
				<div className="space-y-4">
					<DataTable
						title="Delivery Statistics"
						columns={deliveryColumns}
						data={campaign.data.deliveries || []}
					/>
				</div>
			</Card>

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
