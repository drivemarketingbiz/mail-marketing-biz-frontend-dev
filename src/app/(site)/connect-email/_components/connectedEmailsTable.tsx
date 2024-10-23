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
import { formatDate } from "@/lib/utils";
import { VscDebugDisconnect } from "react-icons/vsc";

interface Email {
	id: string;
	serverName: string;
	host: string;
	domain: string;
}

const emails: Email[] = [
	{
		id: "1",
		serverName: "John",
		host: "127.0.0.1",
		domain: "gmail.com",
	},
	{
		id: "2",
		serverName: "Jane",
		host: "127.0.0.1",
		domain: "gmail.com",
	},
	{
		id: "3",
		serverName: "Doe",
		host: "127.0.0.1",
		domain: "gmail.com",
	},
];

const columns: ColumnDef<Email>[] = [
	{
		accessorKey: "serverName",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="py-4 px-0 hover:bg-transparent"
				>
					Server Name
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
		cell: ({ row }) => (
			<span className="capitalize">{row.original.serverName}</span>
		),
	},
	{
		accessorKey: "host",
		header: "Host",
		cell: ({ row }) => <span className="capitalize">{row.original.host}</span>,
	},
	{
		accessorKey: "domain",
		header: "Domain",
		cell: ({ row }) => (
			<span className="capitalize">{row.original.domain}</span>
		),
	},
];

export default function ConnectedEmailsTable() {
	const [status, setStatus] = useState("all");

	const filteredData = emails.filter(
		(email) =>
			status === "all" || email.domain.toLowerCase() === status.toLowerCase()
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
			title="Connected Emails"
			action={
				<Button size="sm" icon={<VscDebugDisconnect />}>
					Connect Email Server
				</Button>
			}
			columns={[
				...columns,
				{
					id: "actions",
					cell: ({ row }) => {
						const email = row.original;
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
											onClick={() => navigator.clipboard.writeText(email.id)}
										>
											Copy Email ID
										</DropdownMenuItem>
										<DropdownMenuSeparator />
										<DropdownMenuItem>View Email</DropdownMenuItem>
										<DropdownMenuItem>Delete Email</DropdownMenuItem>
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
