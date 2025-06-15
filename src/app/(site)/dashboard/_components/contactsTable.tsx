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
import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import {
	Eye,
	Mail,
	MessageSquare,
	MoreHorizontal,
	Shield,
	ShieldCheck,
} from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
	DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Contact, ContactStatus } from "@/interfaces/contact";

interface PaginatedResponse {
	data: Contact[];
	meta: {
		total: number;
		page: number;
		limit: number;
		totalPages: number;
	};
}

const truncateText = (text: string, maxLength: number) => {
	return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
};

const columns: ColumnDef<Contact>[] = [
	{
		accessorKey: "name",
		header: "Name",
		cell: ({ row }) => {
			return (
				<div className="font-medium">{truncateText(row.original.name, 25)}</div>
			);
		},
	},
	{
		accessorKey: "email",
		header: "Email",
		cell: ({ row }) => {
			return (
				<div className="text-sm">{truncateText(row.original.email, 30)}</div>
			);
		},
	},
	{
		accessorKey: "phoneNumber",
		header: "Phone",
		cell: ({ row }) => {
			const phone = row.original.phoneNumber;
			return phone ? (
				<div className="text-sm">{truncateText(phone, 15)}</div>
			) : (
				<span className="text-muted-foreground">-</span>
			);
		},
	},
	{
		accessorKey: "isVerified",
		header: "Verified",
		cell: ({ row }) => {
			const isVerified = row.original.isVerified;
			return (
				<Badge variant={isVerified ? "default" : "secondary"} className="gap-1">
					{isVerified ? (
						<ShieldCheck className="h-3 w-3" />
					) : (
						<Shield className="h-3 w-3" />
					)}
					{isVerified ? "Verified" : "Unverified"}
				</Badge>
			);
		},
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => {
			const status = row.original.status;
			return status ? (
				<Badge
					variant="outline"
					style={{
						backgroundColor: `${status.color}20`,
						color: status.color,
						borderColor: status.color,
					}}
				>
					{status.name}
				</Badge>
			) : (
				<span className="text-muted-foreground">-</span>
			);
		},
	},
	{
		accessorKey: "createdAt",
		header: "Created",
		cell: ({ row }) => {
			return (
				<div className="text-sm text-muted-foreground">
					{formatDate(new Date(row.original.createdAt))}
				</div>
			);
		},
	},
	{
		id: "actions",
		header: "Actions",
		cell: ({ row }) => {
			const contact = row.original;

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
						<DropdownMenuSeparator />
						<DropdownMenuItem asChild>
							<Link href={`/contacts/contact/${contact.id}`}>
								<Eye className="mr-2 h-4 w-4" />
								View Details
							</Link>
						</DropdownMenuItem>
						<DropdownMenuItem>
							<Mail className="mr-2 h-4 w-4" />
							Send Email
						</DropdownMenuItem>
						{contact.phoneNumber && (
							<DropdownMenuItem>
								<MessageSquare className="mr-2 h-4 w-4" />
								Send SMS
							</DropdownMenuItem>
						)}
					</DropdownMenuContent>
				</DropdownMenu>
			);
		},
	},
];

export function ContactsTable() {
	const [verificationStatus, setVerificationStatus] = useState("all");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [contacts, setContacts] = useState<Contact[]>([]);
	const [totalContacts, setTotalContacts] = useState(0);

	// For dashboard, we'll show just the first page with a reasonable limit
	const page = 1;
	const limit = 50;

	const queryString = `/contacts/all-contacts?page=${page}&limit=${limit}&verificationStatus=${verificationStatus}${
		statusFilter !== "all" ? `&statusId=${statusFilter}` : ""
	}`;

	const {
		data: allContactsResponse,
		isFetching,
		refetch,
	} = useApiQuery<Response<PaginatedResponse>>(
		["dashboard-all-contacts", verificationStatus, statusFilter],
		queryString
	);

	const { data: statusesResponse } = useApiQuery<Response<ContactStatus[]>>(
		["contact-statuses"],
		"/contacts/statuses"
	);

	useEffect(() => {
		if (allContactsResponse?.data) {
			setContacts(allContactsResponse.data.data);
			if (allContactsResponse.data.meta) {
				setTotalContacts(allContactsResponse.data.meta.total);
			}
		}
	}, [allContactsResponse]);

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={verificationStatus} onValueChange={setVerificationStatus}>
				<SelectTrigger className="w-[140px]">
					<SelectValue placeholder="Verification" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Contacts</SelectItem>
					<SelectItem value="verified">Verified</SelectItem>
					<SelectItem value="unverified">Unverified</SelectItem>
				</SelectContent>
			</Select>
			<Select value={statusFilter} onValueChange={setStatusFilter}>
				<SelectTrigger className="w-[120px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Status</SelectItem>
					{statusesResponse?.data?.map((status) => (
						<SelectItem key={status.id} value={status.id}>
							{status.name}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);

	return (
		<DataTable
			title={`All Contacts ${totalContacts > 0 ? `(${totalContacts})` : ""}`}
			columns={columns}
			data={contacts}
			filterComponent={filterComponent}
			refresh={refetch}
			loading={isFetching}
		/>
	);
}
