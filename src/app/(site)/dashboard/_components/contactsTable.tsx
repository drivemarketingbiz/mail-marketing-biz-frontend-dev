"use client";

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
import { Badge } from "@/components/ui/badge";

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
		cell: ({ row }) => {
			const status = row.original.status;
			return (
				<Badge variant={status === "active" ? "default" : "secondary"}>
					{status}
				</Badge>
			);
		},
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
			columns={columns}
			data={filteredData ?? []}
			filterComponent={filterComponent}
			refresh={() => {}}
			loading={false}
		/>
	);
}
