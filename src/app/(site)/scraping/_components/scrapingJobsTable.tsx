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
import { useApiMutation, useApiQuery, useApiRefetch } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ScrapingJob, ScrapingMethod, ScrapingStatus } from "@/interfaces/job";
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
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import Link from "next/link";
import VerifyEmailsDialog from "./verifyEmailsDialog";
import { MdOutlineVerifiedUser } from "react-icons/md";

const columns: ColumnDef<ScrapingJob>[] = [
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
		cell: ({ row }) => (
			<span className="capitalize">
				{row.original.username}{" "}
				{row.original.method === ScrapingMethod.BULK_URLS
					? ""
					: row.original.method === ScrapingMethod.CSV_UPLOAD
					? ""
					: row.original.searchQuery
					? "-"
					: ""}{" "}
				{row.original.method !== ScrapingMethod.BULK_URLS &&
					row.original.method !== ScrapingMethod.CSV_UPLOAD &&
					row.original.searchQuery}
			</span>
		),
	},
	{
		accessorKey: "type",
		header: "Platform",
		cell: ({ row }) => <span className="capitalize">{row.original.type}</span>,
	},
	{
		accessorKey: "scrapLimit",
		header: "Scrap Limit",
		cell: ({ row }) => <span>{row.original.scrapLimit}</span>,
	},
	{
		accessorKey: "emailsCollected",
		header: "Emails Collected",
		cell: ({ row }) => (
			<span className="capitalize">{row.original.emailsCollected}</span>
		),
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge
				variant={
					row.original.status === ScrapingStatus.COMPLETED
						? "default"
						: row.original.status === ScrapingStatus.IN_PROGRESS
						? "secondary"
						: "destructive"
				}
				className="capitalize"
			>
				{row.original.status}
			</Badge>
		),
	},
];

export default function ScrapingJobsTable() {
	const [status, setStatus] = useState("all");
	const [jobToDelete, setJobToDelete] = useState<ScrapingJob | null>(null);
	const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
	const [selectedJob, setSelectedJob] = useState<ScrapingJob | null>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const refetchScrapingStats = useApiRefetch();

	const {
		data: scrapingJobs,
		isFetching: isFetchingScrapingJobs,
		refetch: refetchScrapingJobs,
	} = useApiQuery<Response<ScrapingJob[]>>(["scraping-jobs"], "/scraping-jobs");

	const filteredData = scrapingJobs?.data.filter(
		(scrapingJob) =>
			status === "all" ||
			scrapingJob.status.toLowerCase() === status.toLowerCase()
	);

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={status} onValueChange={setStatus}>
				<SelectTrigger className="w-[150px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All</SelectItem>
					{Object.values(ScrapingStatus).map((status) => (
						<SelectItem
							value={status}
							className="capitalize"
							key={status.toLowerCase()}
						>
							{status}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);

	const { mutate: deleteScrapingJob, isPending: isDeleting } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/scraping-jobs/${params.id}`, "DELETE", {
		onSuccess: () => {
			toast({
				title: "Scraping job deleted",
				description: "The scraping job and related data have been deleted.",
			});
			refetchScrapingJobs();
			refetchScrapingStats(["scraping-jobs-stats"]);
			setJobToDelete(null);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const handleDeleteConfirm = () => {
		if (jobToDelete) {
			deleteScrapingJob({ params: { id: jobToDelete.id }, body: {} });
		}
	};

	const { mutate: verifyEmails } = useApiMutation(
		`/scraping-jobs/${selectedJob?.id}/verify-emails`,
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Verification Started",
					description: "The email verification process has been initiated.",
				});
				setVerifyDialogOpen(false);
				refetchScrapingJobs();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const handleVerifyEmails = () => {
		if (selectedJob) {
			verifyEmails({ params: {}, body: {} });
		}
	};

	return (
		<>
			<DataTable
				title="Scraping Jobs"
				columns={[
					...columns,
					{
						id: "actions",
						cell: ({ row }) => {
							const scrapingJob = row.original;
							return (
								<div className="flex items-center justify-end">
									{scrapingJob.status === ScrapingStatus.COMPLETED && (
										<Button
											variant="link"
											size="sm"
											className="flex items-center justify-center gap-2"
											icon={<MdOutlineVerifiedUser />}
											onClick={() => {
												setSelectedJob(scrapingJob);
												setVerifyDialogOpen(true);
											}}
										>
											Verify Emails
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
													navigator.clipboard.writeText(scrapingJob.id)
												}
											>
												Copy Job ID
											</DropdownMenuItem>
											<DropdownMenuSeparator />
											<Link href={`/scraping/${scrapingJob.id}`}>
												<DropdownMenuItem>View Job</DropdownMenuItem>
											</Link>
											<DropdownMenuItem
												onClick={() => setJobToDelete(scrapingJob)}
											>
												Delete Job
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							);
						},
					},
				]}
				data={filteredData ?? []}
				filterComponent={filterComponent}
				refresh={refetchScrapingJobs}
				loading={isFetchingScrapingJobs}
			/>

			<AlertDialog
				open={!!jobToDelete}
				onOpenChange={() => setJobToDelete(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to delete the scraping job{" "}
							{jobToDelete?.username}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will delete the scraping job and all related contacts
							and emails. This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleDeleteConfirm}
							disabled={isDeleting}
						>
							{isDeleting ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<VerifyEmailsDialog
				isOpen={verifyDialogOpen}
				onClose={() => setVerifyDialogOpen(false)}
				onVerify={handleVerifyEmails}
				emailCount={selectedJob?.emailsCollected || 0}
			/>
		</>
	);
}
