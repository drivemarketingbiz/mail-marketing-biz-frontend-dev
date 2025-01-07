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
import { IoCloudUploadOutline } from "react-icons/io5";
import CSVUploadDialog from "@/app/(site)/verify-email/_components/CSVUploadDialog";
import {
	ScrapingMethod,
	VerificationJob,
	VerificationStatus,
} from "@/interfaces/job";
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
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation, useApiRefetch } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { IoCheckmarkCircleOutline } from "react-icons/io5";
import VerifyCompletedJobsDialog from "./verifyCompletedJobsDialog";

const columns: ColumnDef<VerificationJob>[] = [
	{
		accessorKey: "scrapingJob.username",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="py-4 px-0 hover:bg-transparent"
				>
					Username
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
		cell: ({ row }) => (
			<span className="capitalize">
				{row.original.scrapingJob.username}{" "}
				{row.original.scrapingJob.method === ScrapingMethod.BULK_URLS
					? ""
					: row.original.scrapingJob.method === ScrapingMethod.CSV_UPLOAD
					? ""
					: row.original.scrapingJob.searchQuery
					? "-"
					: ""}{" "}
				{row.original.scrapingJob.method !== ScrapingMethod.BULK_URLS &&
					row.original.scrapingJob.method !== ScrapingMethod.CSV_UPLOAD &&
					row.original.scrapingJob.searchQuery}
			</span>
		),
	},
	{
		accessorKey: "totalEmails",
		header: "Total Emails",
	},
	{
		accessorKey: "verifiedEmails",
		header: "Verified Emails",
	},
	{
		accessorKey: "status",
		header: "Verification Status",
		cell: ({ row }) => (
			<Badge
				variant={
					row.original.status === VerificationStatus.COMPLETED
						? "default"
						: row.original.status === VerificationStatus.IN_PROGRESS
						? "secondary"
						: row.original.status === VerificationStatus.PAUSED
						? "outline"
						: "destructive"
				}
				className="capitalize"
			>
				{row.original.status.replace(/_/g, " ")}
			</Badge>
		),
	},
];

interface VerificationJobsTableProps {
	jobs: VerificationJob[] | undefined;
	isLoading: boolean;
	refetch: () => void;
}

export default function VerificationJobsTable({
	jobs,
	isLoading,
	refetch,
}: VerificationJobsTableProps) {
	const [status, setStatus] = useState("all");
	const [jobToDelete, setJobToDelete] = useState<VerificationJob | null>(null);
	const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
	const [isVerifyDialogOpen, setIsVerifyDialogOpen] = useState(false);
	const [jobToPause, setJobToPause] = useState<VerificationJob | null>(null);
	const [jobToResume, setJobToResume] = useState<VerificationJob | null>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const refetchVerificationStats = useApiRefetch();

	const filteredData = Array.isArray(jobs)
		? jobs.filter(
				(job) =>
					status === "all" || job.status.toLowerCase() === status.toLowerCase()
		  )
		: [];

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={status} onValueChange={setStatus}>
				<SelectTrigger className="w-[150px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All</SelectItem>
					<SelectItem value="completed">Completed</SelectItem>
					<SelectItem value="in-progress">In Progress</SelectItem>
					<SelectItem value="failed">Failed</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);

	const { mutate: uploadCSV, isPending: isUploading } = useApiMutation<
		unknown,
		FormData,
		{}
	>(() => `/verify-email/upload-csv`, "POST", {
		onSuccess: () => {
			toast({
				title: "Success",
				description:
					"CSV file uploaded successfully. Verification process started.",
			});
			refetch();
			refetchVerificationStats(["verification-jobs"]);
			setIsUploadDialogOpen(false);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const handleFileUpload = async (file: File) => {
		// Validate file type
		if (!file.name.endsWith(".csv")) {
			toast({
				title: "Invalid file type",
				description: "Please upload a CSV file",
				variant: "destructive",
			});
			return;
		}

		// Validate file size (e.g., max 5MB)
		const maxSize = 5 * 1024 * 1024; // 5MB in bytes
		if (file.size > maxSize) {
			toast({
				title: "File too large",
				description: "Please upload a file smaller than 5MB",
				variant: "destructive",
			});
			return;
		}

		// Create FormData
		const formData = new FormData();
		formData.append("file", file);

		uploadCSV({ params: {}, body: formData });
	};

	const { mutate: deleteVerificationJob, isPending: isDeleting } =
		useApiMutation<unknown, {}, { id: string }>(
			(params) => `/verify-email/job/${params.id}`,
			"DELETE",
			{
				onSuccess: () => {
					toast({
						title: "Verification job deleted",
						description:
							"The verification job and related data have been deleted.",
					});
					refetch();
					refetchVerificationStats(["verification-jobs"]);
					setJobToDelete(null);
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const handleDeleteConfirm = () => {
		if (jobToDelete) {
			deleteVerificationJob({ params: { id: jobToDelete.id }, body: {} });
		}
	};

	const { mutate: startVerification, isPending: isVerifying } = useApiMutation<
		unknown,
		{},
		{ scrapingJobId: string }
	>(
		(params) => `/scraping-jobs/${params.scrapingJobId}/verify-emails`,
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Verification started",
					description: "The verification process has been initiated.",
				});
				refetch();
				refetchVerificationStats(["verification-jobs"]);
				setIsVerifyDialogOpen(false);
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const handleVerifyJob = (jobId: string) => {
		startVerification({ params: { scrapingJobId: jobId }, body: {} });
	};

	const { mutate: pauseVerification, isPending: isPausing } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/verify-email/job/${params.id}/pause`, "POST", {
		onSuccess: () => {
			toast({
				title: "Verification paused",
				description: "The verification process has been paused.",
			});
			refetch();
			refetchVerificationStats(["verification-jobs"]);
			setJobToPause(null);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: resumeVerification, isPending: isResuming } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/verify-email/job/${params.id}/resume`, "POST", {
		onSuccess: () => {
			toast({
				title: "Verification resumed",
				description: "The verification process has been resumed.",
			});
			refetch();
			refetchVerificationStats(["verification-jobs"]);
			setJobToResume(null);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const handlePauseConfirm = () => {
		if (jobToPause) {
			pauseVerification({ params: { id: jobToPause.id }, body: {} });
		}
	};

	const handleResumeConfirm = () => {
		if (jobToResume) {
			resumeVerification({ params: { id: jobToResume.id }, body: {} });
		}
	};

	return (
		<>
			<DataTable
				title="Verification Jobs"
				action={
					<div className="flex items-center gap-2">
						<Button
							size="sm"
							icon={<IoCheckmarkCircleOutline />}
							onClick={() => setIsVerifyDialogOpen(true)}
							variant="outline"
						>
							Verify Completed Jobs
						</Button>
						<Button
							size="sm"
							icon={<IoCloudUploadOutline />}
							onClick={() => setIsUploadDialogOpen(true)}
						>
							Upload CSV
						</Button>
					</div>
				}
				columns={[
					...columns,
					{
						id: "actions",
						cell: ({ row }) => {
							const job = row.original;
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
												onClick={() => navigator.clipboard.writeText(job.id)}
											>
												Copy Job ID
											</DropdownMenuItem>
											<DropdownMenuSeparator />
											<Link href={`/verify-email/${job.id}`}>
												<DropdownMenuItem>View Job</DropdownMenuItem>
											</Link>
											{job.status === VerificationStatus.IN_PROGRESS && (
												<DropdownMenuItem onClick={() => setJobToPause(job)}>
													Pause Job
												</DropdownMenuItem>
											)}
											{job.status === VerificationStatus.PAUSED && (
												<DropdownMenuItem onClick={() => setJobToResume(job)}>
													Resume Job
												</DropdownMenuItem>
											)}
											<DropdownMenuItem onClick={() => setJobToDelete(job)}>
												Delete Job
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
			<CSVUploadDialog
				isOpen={isUploadDialogOpen}
				onClose={() => setIsUploadDialogOpen(false)}
				onUpload={handleFileUpload}
				isUploading={isUploading}
			/>
			<VerifyCompletedJobsDialog
				isOpen={isVerifyDialogOpen}
				onClose={() => setIsVerifyDialogOpen(false)}
				onVerify={handleVerifyJob}
				isVerifying={isVerifying}
			/>

			<AlertDialog
				open={!!jobToDelete}
				onOpenChange={() => setJobToDelete(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to delete the verification job for{" "}
							{jobToDelete?.scrapingJob.username}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will delete the verification job and all related data.
							This action cannot be undone.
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
							Are you sure you want to pause the verification job for{" "}
							{jobToPause?.scrapingJob.username}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will pause the verification process. You can resume it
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
							Are you sure you want to resume the verification job for{" "}
							{jobToResume?.scrapingJob.username}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will resume the verification process.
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
		</>
	);
}
