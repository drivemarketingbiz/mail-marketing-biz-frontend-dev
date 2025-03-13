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
import { MdPause, MdPlayArrow, MdRefresh } from "react-icons/md";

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
		cell: ({ row }) => {
			const name = `${row.original.username} ${
				row.original.method === ScrapingMethod.BULK_URLS
					? ""
					: row.original.method === ScrapingMethod.CSV_UPLOAD
					? ""
					: row.original.searchQuery
					? "-"
					: ""
			} ${
				row.original.method !== ScrapingMethod.BULK_URLS &&
				row.original.method !== ScrapingMethod.CSV_UPLOAD &&
				row.original.searchQuery
					? row.original.searchQuery
					: ""
			}`.trim();

			return (
				<div className="max-w-[200px]" title={name}>
					<span className="capitalize truncate block overflow-hidden text-ellipsis whitespace-nowrap">
						{name}
					</span>
				</div>
			);
		},
	},
	{
		accessorKey: "type",
		header: "Platform",
		cell: ({ row }) => (
			<span className="capitalize truncate block max-w-[100px]">
				{row.original.type}
			</span>
		),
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
		accessorKey: "autoVerify",
		header: "Auto Verify",
		cell: ({ row }) => (
			<span className="capitalize">
				{row.original.autoVerify ? "Yes" : "No"}
			</span>
		),
	},
	{
		accessorKey: "isContinuous",
		header: "Type",
		cell: ({ row }) => {
			const job = row.original;
			return job.isContinuous ? (
				<div className="flex items-center gap-1 text-primary">
					<div className="flex flex-col max-w-[150px]">
						<span>Continuous</span>
						{job.searchQuery && (
							<span
								className="text-xs text-muted-foreground truncate"
								title={`Query: ${job.searchQuery}`}
							>
								Query: {job.searchQuery}
							</span>
						)}
					</div>
				</div>
			) : (
				<div className="flex items-center gap-1">
					<span>One-time</span>
				</div>
			);
		},
	},
	{
		accessorKey: "progress",
		header: "Progress",
		cell: ({ row }) => {
			const job = row.original;
			if (job.isContinuous) {
				return (
					<div className="flex flex-col gap-1 max-w-[150px]">
						<div className="flex items-center gap-2">
							<span className="truncate">Daily {job.dailyScrapLimit}</span>
						</div>
						<div className="flex flex-col text-xs text-muted-foreground">
							<span className="truncate">
								Total collected: {job.emailsCollected}
							</span>
						</div>
					</div>
				);
			}
			return (
				<div className="flex items-center gap-2">
					<span>{job.emailsCollected}</span>
					<span className="text-muted-foreground">/</span>
					<span>{job.scrapLimit}</span>
				</div>
			);
		},
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => {
			const status = row.original.status;

			return (
				<div className="flex flex-col gap-1">
					<Badge
						variant={
							status === ScrapingStatus.COMPLETED
								? "default"
								: status === ScrapingStatus.ACTIVE
								? "secondary"
								: status === ScrapingStatus.PAUSED
								? "outline"
								: "destructive"
						}
						className="capitalize w-fit"
					>
						{status}
					</Badge>
				</div>
			);
		},
	},
];

export default function ScrapingJobsTable() {
	const [status, setStatus] = useState("all");
	const [jobToDelete, setJobToDelete] = useState<ScrapingJob | null>(null);
	const [jobToPause, setJobToPause] = useState<ScrapingJob | null>(null);
	const [jobToResume, setJobToResume] = useState<ScrapingJob | null>(null);
	const [jobToRetry, setJobToRetry] = useState<ScrapingJob | null>(null);
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const refetchScrapingStats = useApiRefetch();

	const {
		data: scrapingJobsResponse,
		isFetching: isFetchingScrapingJobs,
		refetch: refetchScrapingJobs,
	} = useApiQuery<Response<{ jobs: ScrapingJob[]; total: number }>>(
		["scraping-jobs", status, page.toString(), pageSize.toString()],
		`/scraping-jobs?${
			status !== "all" ? `status=${status}&` : ""
		}page=${page}&limit=${pageSize}`
	);

	const filteredData = scrapingJobsResponse?.data.jobs || [];
	const totalJobs = scrapingJobsResponse?.data.total || 0;
	const totalPages = Math.ceil(totalJobs / pageSize);

	const handlePageChange = (newPage: number) => {
		setPage(newPage);
	};

	const handlePageSizeChange = (newPageSize: number) => {
		setPageSize(newPageSize);
		setPage(1); // Reset to first page when changing page size
	};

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

	const { mutate: pauseScraping, isPending: isPausing } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/scraping-jobs/${params.id}/stop`, "POST", {
		onSuccess: () => {
			toast({
				title: "Scraping paused",
				description: "The scraping process has been paused.",
			});
			refetchScrapingJobs();
			refetchScrapingStats(["scraping-jobs-stats"]);
			setJobToPause(null);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: resumeScraping, isPending: isResuming } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/scraping-jobs/${params.id}/resume`, "POST", {
		onSuccess: () => {
			toast({
				title: "Scraping resumed",
				description: "The scraping process has been resumed.",
			});
			refetchScrapingJobs();
			refetchScrapingStats(["scraping-jobs-stats"]);
			setJobToResume(null);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: retryScraping, isPending: isRetrying } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/scraping-jobs/${params.id}/retry`, "POST", {
		onSuccess: () => {
			refetchScrapingJobs();
		},
	});

	const handlePauseConfirm = () => {
		if (jobToPause) {
			pauseScraping({ params: { id: jobToPause.id }, body: {} });
		}
	};

	const handleResumeConfirm = () => {
		if (jobToResume) {
			resumeScraping({ params: { id: jobToResume.id }, body: {} });
		}
	};

	const handleRetryConfirm = () => {
		if (jobToRetry) {
			retryScraping({ params: { id: jobToRetry.id }, body: {} });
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
							const canPause = scrapingJob.status === ScrapingStatus.ACTIVE;
							const canResume = scrapingJob.status === ScrapingStatus.PAUSED;
							const canRetry =
								scrapingJob.retryCount > 0 &&
								scrapingJob.status === ScrapingStatus.FAILED;

							return (
								<div className="flex items-center justify-end">
									{canPause && (
										<Button
											variant="ghost"
											size="sm"
											onClick={() => setJobToPause(scrapingJob)}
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
											onClick={() => setJobToResume(scrapingJob)}
											className="flex items-center gap-1 text-green-600 hover:text-green-700"
										>
											<MdPlayArrow className="h-4 w-4" />
											Resume
										</Button>
									)}
									{canRetry && (
										<Button
											variant="ghost"
											size="sm"
											onClick={() => setJobToRetry(scrapingJob)}
											className="flex items-center gap-1 text-yellow-600 hover:text-yellow-700"
										>
											<MdRefresh className="h-4 w-4" />
											Retry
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
												disabled={scrapingJob.status === ScrapingStatus.ACTIVE}
											>
												Delete Job
											</DropdownMenuItem>
											{canPause && (
												<DropdownMenuItem
													onClick={() => setJobToPause(scrapingJob)}
												>
													Pause Job
												</DropdownMenuItem>
											)}
											{canResume && (
												<DropdownMenuItem
													onClick={() => setJobToResume(scrapingJob)}
												>
													Resume Job
												</DropdownMenuItem>
											)}
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							);
						},
					},
				]}
				data={filteredData}
				filterComponent={filterComponent}
				refresh={refetchScrapingJobs}
				loading={isFetchingScrapingJobs}
				pagination={{
					currentPage: page,
					totalPages: totalPages,
					onPageChange: handlePageChange,
					pageSize: pageSize,
					onPageSizeChange: handlePageSizeChange,
				}}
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

			<AlertDialog open={!!jobToPause} onOpenChange={() => setJobToPause(null)}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to pause the scraping job for{" "}
							{jobToPause?.username}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will pause the scraping process. You can resume it
							later.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handlePauseConfirm}
							disabled={isPausing}
						>
							{isPausing ? "Pausing..." : "Pause"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<AlertDialog
				open={!!jobToResume}
				onOpenChange={() => setJobToResume(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to resume the scraping job for{" "}
							{jobToResume?.username}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will resume the scraping process.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleResumeConfirm}
							disabled={isResuming}
						>
							{isResuming ? "Resuming..." : "Resume"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<AlertDialog open={!!jobToRetry} onOpenChange={() => setJobToRetry(null)}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to retry the scraping job for{" "}
							{jobToRetry?.username}?
						</AlertDialogTitle>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleRetryConfirm}
							disabled={isRetrying}
						>
							{isRetrying ? "Retrying..." : "Retry"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
