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
import Link from "next/link";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

interface VerificationJob {
	id: string;
	name: string;
	contactsCount: number;
	status: "done" | "in-progress" | "failed";
}

const verificationJobs: VerificationJob[] = [
	{
		id: "1",
		name: "John",
		contactsCount: 1000,
		status: "done",
	},
	{
		id: "2",
		name: "Jane",
		contactsCount: 500,
		status: "in-progress",
	},
	{
		id: "3",
		name: "Doe",
		contactsCount: 300,
		status: "failed",
	},
];

const columns: ColumnDef<VerificationJob>[] = [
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
		cell: ({ row }) => <span className="capitalize">{row.original.name}</span>,
	},
	{
		accessorKey: "contactsCount",
		header: "Contacts Count",
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge
				variant={
					row.original.status === "done"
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

export default function VerificationJobsTable() {
	const [status, setStatus] = useState("all");

	const filteredData = verificationJobs.filter(
		(job) =>
			status === "all" || job.status.toLowerCase() === status.toLowerCase()
	);

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={status} onValueChange={setStatus}>
				<SelectTrigger className="w-[150px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All</SelectItem>
					<SelectItem value="done">Done</SelectItem>
					<SelectItem value="in-progress">In Progress</SelectItem>
					<SelectItem value="failed">Failed</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);

	return (
		<DataTable
			title="Verification Jobs"
			columns={[
				...columns,
				{
					id: "actions",
					cell: ({ row }) => {
						const user = row.original;
						return (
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
										onClick={() => navigator.clipboard.writeText(user.id)}
									>
										Copy Job ID
									</DropdownMenuItem>
									<DropdownMenuSeparator />
									<DropdownMenuItem>View Job</DropdownMenuItem>
									<DropdownMenuItem>Delete Job</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						);
					},
				},
			]}
			data={filteredData ?? []}
			filterComponent={filterComponent}
			refresh={() => {}}
			loading={false}
		/>
	);
}
