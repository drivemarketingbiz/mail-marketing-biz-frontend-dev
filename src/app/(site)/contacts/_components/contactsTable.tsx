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

interface ContactList {
	id: string;
	name: string;
	contactCount: number;
	status: "done" | "in-progress" | "not-verified" | "failed";
}

const contacts: ContactList[] = [
	{
		id: "1",
		name: "John",
		contactCount: 100,
		status: "done",
	},
	{
		id: "2",
		name: "Jane",
		contactCount: 100,
		status: "in-progress",
	},
	{
		id: "3",
		name: "Doe",
		contactCount: 100,
		status: "failed",
	},
];

const columns: ColumnDef<ContactList>[] = [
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
		accessorKey: "contactCount",
		header: "Contact Count",
		cell: ({ row }) => (
			<span className="capitalize">{row.original.contactCount}</span>
		),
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

export default function CampaignsTable() {
	const [status, setStatus] = useState("all");

	const filteredData = contacts.filter(
		(contact) =>
			status === "all" || contact.status.toLowerCase() === status.toLowerCase()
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
			title="Contacts"
			action={
				<Button size="sm" icon={<IoCloudUploadOutline />}>
					Upload Contact List
				</Button>
			}
			columns={[
				...columns,
				{
					id: "actions",
					cell: ({ row }) => {
						const contact = row.original;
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
											onClick={() => navigator.clipboard.writeText(contact.id)}
										>
											Copy Contact List ID
										</DropdownMenuItem>
										<DropdownMenuSeparator />
										<DropdownMenuItem>View Contact List</DropdownMenuItem>
										<DropdownMenuItem>Delete Contact List</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</div>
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
