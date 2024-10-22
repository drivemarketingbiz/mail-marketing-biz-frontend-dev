"use client";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/dataTable";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";

interface Contact {
	id: string;
	name: string;
	totalCount: number;
	status: "active" | "inactive" | "pending";
}

const contacts: Contact[] = [
	{ id: "1", name: "Marketing List", totalCount: 1000, status: "active" },
	{ id: "2", name: "Sales Prospects", totalCount: 500, status: "inactive" },
	{
		id: "3",
		name: "Newsletter Subscribers",
		totalCount: 2500,
		status: "active",
	},
	{ id: "4", name: "Event Attendees", totalCount: 300, status: "pending" },
	{ id: "5", name: "Customer Support", totalCount: 750, status: "active" },
];

const columns: ColumnDef<Contact>[] = [
	{
		accessorKey: "name",
		header: "Name",
	},
	{
		accessorKey: "totalCount",
		header: "Total Count",
	},
	{
		accessorKey: "status",
		header: "Status",
	},
];

export function ContactsTable() {
	const [status, setStatus] = useState("active");

	const filteredData = contacts.filter(
		(user) => user.status.toLowerCase() === status.toLowerCase()
	);

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={status} onValueChange={setStatus}>
				<SelectTrigger className="w-[150px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="active">Active</SelectItem>
					<SelectItem value="inactive">Inactive</SelectItem>
					<SelectItem value="pending">Pending</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);
	return (
		<DataTable
			title="Contacts List"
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
										Copy user ID
									</DropdownMenuItem>
									<DropdownMenuSeparator />
									<Link href={`/users/${user.id}`}>
										<DropdownMenuItem>View profile</DropdownMenuItem>
									</Link>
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
