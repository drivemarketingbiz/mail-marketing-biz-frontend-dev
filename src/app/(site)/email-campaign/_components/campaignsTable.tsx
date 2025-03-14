"use client";

import { DataTable } from "@/components/dataTable";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { MdPause, MdPlayArrow } from "react-icons/md";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { MdOutlineCampaign } from "react-icons/md";
import {
	EmailCampaign,
	EmailCampaignStatus,
} from "@/interfaces/email-campaign";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import Link from "next/link";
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
import { useRouter } from "next/navigation";

const columns: ColumnDef<EmailCampaign>[] = [
	{
		accessorKey: "name",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="py-4 px-0 hover:bg-transparent"
				>
					Name
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
	},
	{
		accessorKey: "smsOnly",
		header: "Type",
		cell: ({ row }) => (
			<div>
				{row.original.smsOnly ? (
					<Badge variant="secondary">SMS Only</Badge>
				) : (
					<span className="text-sm">Email + SMS</span>
				)}
			</div>
		),
	},
	{
		accessorKey: "fromEmails",
		header: "From Emails",
		cell: ({ row }) => (
			<span>
				{row.original.fromEmails.length > 1
					? `${row.original.fromEmails[0]} +${
							row.original.fromEmails.length - 1
					  }`
					: row.original.fromEmails[0]}
			</span>
		),
	},
	{
		accessorKey: "totalRecipients",
		header: "Recipients",
	},
	{
		accessorKey: "emailsSent",
		header: "Sent",
		cell: ({ row }) => (
			<p className="text-sm font-medium">
				{row.original.smsOnly
					? `${row.original.emailsSent} SMS`
					: `${row.original.emailsSent} emails`}
			</p>
		),
	},
	{
		accessorKey: "dailyLimit",
		header: "Daily Sending Limit",
		cell: ({ row }) => (
			<p className="text-sm font-medium">
				{row.original.smsOnly
					? row.original.dailyLimit
						? `${row.original.dailyLimit} SMS`
						: "Unlimited"
					: row.original.dailyLimit
					? `${row.original.dailyLimit} emails`
					: "Unlimited"}
			</p>
		),
	},
	{
		accessorKey: "stopOnReply",
		header: "Stop on Reply",
		cell: ({ row }) => (
			<p className="text-sm font-medium">
				{row.original.stopOnReply ? "Yes" : "No"}
			</p>
		),
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge
				variant={
					row.original.status === "completed"
						? "default"
						: row.original.status === "active"
						? "secondary"
						: row.original.status === "failed"
						? "destructive"
						: "outline"
				}
				className="capitalize"
			>
				{row.original.status.replace(/_/g, " ")}
			</Badge>
		),
	},
];

interface CampaignsTableProps {
	campaigns: EmailCampaign[];
	isLoading: boolean;
	refetch: () => void;
}

export default function CampaignsTable({
	campaigns,
	isLoading,
	refetch,
}: CampaignsTableProps) {
	const [status, setStatus] = useState("all");
	const [campaignToDelete, setCampaignToDelete] =
		useState<EmailCampaign | null>(null);
	const [campaignToPause, setCampaignToPause] = useState<EmailCampaign | null>(
		null
	);
	const [campaignToResume, setCampaignToResume] =
		useState<EmailCampaign | null>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const router = useRouter();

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
			refetch();
			setCampaignToDelete(null);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: pauseCampaign, isPending: isPausing } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/email-campaigns/${params.id}/pause`, "POST", {
		onSuccess: () => {
			toast({
				title: "Campaign paused",
				description: "The campaign has been paused successfully.",
			});
			refetch();
			setCampaignToPause(null);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: resumeCampaign, isPending: isResuming } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/email-campaigns/${params.id}/resume`, "POST", {
		onSuccess: () => {
			toast({
				title: "Campaign resumed",
				description: "The campaign has been resumed successfully.",
			});
			refetch();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const filteredData = campaigns.filter(
		(campaign) =>
			status === "all" || campaign.status.toLowerCase() === status.toLowerCase()
	);

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={status} onValueChange={setStatus}>
				<SelectTrigger className="w-[150px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All</SelectItem>
					<SelectItem value="draft">Draft</SelectItem>
					<SelectItem value="scheduled">Scheduled</SelectItem>
					<SelectItem value="active">Active</SelectItem>
					<SelectItem value="completed">Completed</SelectItem>
					<SelectItem value="failed">Failed</SelectItem>
					<SelectItem value="cancelled">Cancelled</SelectItem>
					<SelectItem value="paused">Paused</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);

	return (
		<>
			<DataTable
				title="Campaigns"
				action={
					<Button
						size="sm"
						icon={<MdOutlineCampaign />}
						onClick={() => router.push("/email-campaign/new")}
					>
						Start New Campaign
					</Button>
				}
				columns={[
					...columns,
					{
						id: "actions",
						cell: ({ row }) => {
							const campaign = row.original;
							const canPause = ["scheduled", "active"].includes(
								campaign.status
							);
							const canResume = campaign.status === "paused";

							return (
								<div className="flex items-center justify-end">
									{canPause && (
										<Button
											variant="ghost"
											size="sm"
											onClick={() => setCampaignToPause(campaign)}
											className="flex items-center gap-1 text-yellow-600 hover:text-yellow-700"
										>
											<MdPause className="h-4 w-4" />
											Pause
										</Button>
									)}
									{canResume && (
										<Button
											variant="ghost"
											size="sm"
											onClick={() => setCampaignToResume(campaign)}
											disabled={isResuming}
											className="flex items-center gap-1 text-green-600 hover:text-green-700"
										>
											<MdPlayArrow className="h-4 w-4" />
											{isResuming ? "Resuming..." : "Resume"}
										</Button>
									)}
									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<Button variant="ghost" className="h-8 w-8 p-0">
												<span className="sr-only">Open menu</span>
												<MoreHorizontal className="h-4 w-4" />
											</Button>
										</DropdownMenuTrigger>
										<DropdownMenuContent align="end">
											<DropdownMenuLabel>Actions</DropdownMenuLabel>
											<DropdownMenuItem
												onClick={() =>
													navigator.clipboard.writeText(campaign.id)
												}
											>
												Copy Campaign ID
											</DropdownMenuItem>
											<DropdownMenuSeparator />
											{campaign.status !== EmailCampaignStatus.DRAFT && (
												<Link href={`/email-campaign/${campaign.id}`}>
													<DropdownMenuItem>View Campaign</DropdownMenuItem>
												</Link>
											)}
											{campaign.status === EmailCampaignStatus.DRAFT && (
												<Link href={`/email-campaign/${campaign.id}/edit`}>
													<DropdownMenuItem>Edit Campaign</DropdownMenuItem>
												</Link>
											)}
											<DropdownMenuItem
												onClick={() => setCampaignToDelete(campaign)}
												disabled={campaign.status === "active"}
											>
												Delete Campaign
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							);
						},
					},
				]}
				data={filteredData}
				filterComponent={filterComponent}
				refresh={refetch}
				loading={isLoading}
			/>
			<AlertDialog
				open={!!campaignToDelete}
				onOpenChange={() => setCampaignToDelete(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to delete the campaign
							{campaignToDelete?.name}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will delete the campaign and all related data. This
							action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								if (campaignToDelete) {
									deleteCampaign({
										params: { id: campaignToDelete.id },
										body: {},
									});
								}
							}}
							disabled={isDeleting}
						>
							{isDeleting ? "Deleting..." : "Delete Campaign"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			<AlertDialog
				open={!!campaignToPause}
				onOpenChange={() => setCampaignToPause(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to pause the campaign
							{campaignToPause?.name}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							{campaignToPause?.status === "scheduled"
								? "This will prevent the campaign from starting at its scheduled time. You can resume it later."
								: "This will pause sending any remaining emails in the campaign. You can resume it later."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								if (campaignToPause) {
									pauseCampaign({
										params: { id: campaignToPause.id },
										body: {},
									});
								}
							}}
							disabled={isPausing}
						>
							{isPausing ? "Pausing..." : "Pause Campaign"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			<AlertDialog
				open={!!campaignToResume}
				onOpenChange={() => setCampaignToResume(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to resume the campaign{" "}
							{campaignToResume?.name}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This will resume sending any remaining emails in the campaign.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								if (campaignToResume) {
									resumeCampaign({
										params: { id: campaignToResume.id },
										body: {},
									});
								}
							}}
							disabled={isResuming}
						>
							{isResuming ? "Resuming..." : "Resume Campaign"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
