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
import { MdOutlineVerifiedUser } from "react-icons/md";
import { IoCloudUploadOutline } from "react-icons/io5";
import CSVUploadDialog from "@/app/(site)/verify-email/_components/CSVUploadDialog";
import { VerificationJob } from "@/interfaces/job";
import Link from "next/link";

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
			<span className="capitalize">{row.original.scrapingJob.username}</span>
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
		header: "Status",
		cell: ({ row }) => (
			<Badge
				variant={
					row.original.status === "completed"
						? "default"
						: row.original.status === "in-progress"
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
	const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);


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

	const handleFileUpload = (file: File) => {
		// Handle the file upload here
		console.log("Uploaded file:", file);
		// You can add your file processing logic here
	};

	return (
		<>
			<DataTable
				title="Verification Jobs"
				action={
					<Button
						size="sm"
						icon={<IoCloudUploadOutline />}
						onClick={() => setIsUploadDialogOpen(true)}
					>
						Upload CSV
					</Button>
				}
				columns={[
					...columns,
					{
						id: "actions",
						cell: ({ row }) => {
							const job = row.original;
							return (
								<div className="flex items-center justify-end">
									<Button
										variant="link"
										size="sm"
										className="flex items-center justify-center gap-2"
										icon={<MdOutlineVerifiedUser />}
									>
										Verify Job
									</Button>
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
											<DropdownMenuItem>Delete Job</DropdownMenuItem>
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
			/>
		</>
	);
}
