"use client";

import { DataTable } from "@/components/dataTable";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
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
import { formatDate } from "@/lib/utils";
import { MdOutlineCampaign } from "react-icons/md";
import NewCampaignSheet from "./newCampaignSheet";
import { EmailCampaign } from "@/interfaces/email-campaign";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import Link from "next/link";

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
		accessorKey: "subject",
		header: "Subject",
	},
	{
		accessorKey: "scheduledFor",
		header: "Scheduled For",
		cell: ({ row }) => (
			<span>{formatDate(row.original.scheduledFor)}</span>
		),
	},
	{
		accessorKey: "totalRecipients",
		header: "Recipients",
	},
	{
		accessorKey: "emailsSent",
		header: "Sent",
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge
				variant={
					row.original.status === "completed"
						? "default"
						: row.original.status === "in_progress"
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

export default function CampaignsTable({ campaigns, isLoading, refetch }: CampaignsTableProps) {
	const [status, setStatus] = useState("all");
	const [isNewCampaignOpen, setIsNewCampaignOpen] = useState(false);
	const [campaignToDelete, setCampaignToDelete] = useState<EmailCampaign | null>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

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
					<SelectItem value="in_progress">In Progress</SelectItem>
					<SelectItem value="completed">Completed</SelectItem>
					<SelectItem value="failed">Failed</SelectItem>
					<SelectItem value="cancelled">Cancelled</SelectItem>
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
						onClick={() => setIsNewCampaignOpen(true)}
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
							return (
								<div className="flex items-center justify-end">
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
												onClick={() => navigator.clipboard.writeText(campaign.id)}
											>
												Copy Campaign ID
											</DropdownMenuItem>
											<DropdownMenuSeparator />
											<Link href={`/email-campaign/${campaign.id}`}>
												<DropdownMenuItem>View Campaign</DropdownMenuItem>
											</Link>
											<DropdownMenuItem 
												onClick={() => setCampaignToDelete(campaign)}
												disabled={campaign.status === "in_progress"}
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
			<NewCampaignSheet
				isOpen={isNewCampaignOpen}
				onClose={() => setIsNewCampaignOpen(false)}
			/>
		</>
	);
}
