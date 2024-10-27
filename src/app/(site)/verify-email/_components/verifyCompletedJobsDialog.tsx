"use client";

import React, { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ScrapingJob } from "@/interfaces/job";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

interface VerifyCompletedJobsDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onVerify: (jobId: string) => void;
	isVerifying: boolean;
}

const VerifyCompletedJobsDialog: React.FC<VerifyCompletedJobsDialogProps> = ({
	isOpen,
	onClose,
	onVerify,
	isVerifying,
}) => {
	const [selectedJob, setSelectedJob] = useState<string | null>(null);

	const {
		data: completedJobs,
		isLoading,
		refetch,
	} = useApiQuery<Response<ScrapingJob[]>>(
		["completed-scraping-jobs"],
		"/scraping-jobs?status=completed"
	);

	const handleVerify = () => {
		if (selectedJob) {
			onVerify(selectedJob);
		}
	};

	const columns: ColumnDef<ScrapingJob>[] = [
		{
			accessorKey: "username",
			header: "Username",
		},
		{
			accessorKey: "type",
			header: "Platform",
		},
		{
			accessorKey: "emailsCollected",
			header: "Emails Collected",
		},
		{
			accessorKey: "status",
			header: "Status",
			cell: ({ row }) => (
				<Badge variant="default" className="capitalize">
					{row.original.status}
				</Badge>
			),
		},
		{
			id: "actions",
			cell: ({ row }) => (
				<Button
					variant={selectedJob === row.original.id ? "default" : "outline"}
					size="sm"
					onClick={() =>
						setSelectedJob(
							row.original.id === selectedJob ? null : row.original.id
						)
					}
				>
					{selectedJob === row.original.id ? <>Unselect</> : <>Select</>}
				</Button>
			),
		},
	];

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-3xl">
				<DialogHeader>
					<DialogTitle>Verify Completed Scraping Jobs</DialogTitle>
				</DialogHeader>
				<DataTable
					title="Completed Scraping Jobs"
					columns={columns}
					data={completedJobs?.data ?? []}
					loading={isLoading}
					refresh={() => refetch()}
				/>
				<div className="flex justify-end mt-4">
					<Button onClick={onClose} variant="outline" className="mr-2">
						Cancel
					</Button>
					<Button onClick={handleVerify} disabled={!selectedJob || isVerifying}>
						{isVerifying ? "Verifying..." : "Verify Selected Job"}
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default VerifyCompletedJobsDialog;
