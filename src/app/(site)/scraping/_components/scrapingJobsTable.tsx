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
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ScrapingJob, ScrapingStatus } from "@/interfaces/job";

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
			<span className="capitalize">{row.original.username}</span>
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

export default function CampaignsTable() {
	const [status, setStatus] = useState("all");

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

	return (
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
										<DropdownMenuItem>View Job</DropdownMenuItem>
										<DropdownMenuItem>Delete Job</DropdownMenuItem>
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
	);
}
