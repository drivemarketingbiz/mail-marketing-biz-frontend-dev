"use client";

import { useState, useEffect } from "react";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import PageHeader from "@/components/pageheader";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Mail, MessageSquare, MoreHorizontal } from "lucide-react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
	DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

// Import the dialog components
import EmailDialog from "../_components/email-dialog";
import SmsDialog from "../_components/sms-dialog";
import Link from "next/link";

interface Contact {
	id: string;
	name: string;
	email: string;
	isVerified: boolean;
	contactList: {
		id: string;
		name: string;
	};
	createdAt: string;
	phoneNumber?: string;
}

interface PaginatedResponse {
	data: Contact[];
	meta: {
		total: number;
		page: number;
		limit: number;
		totalPages: number;
	};
}

export default function AllContacts() {
	const [verificationStatus, setVerificationStatus] = useState("all");
	const [page, setPage] = useState(1);
	const [limit, setLimit] = useState(10);
	const [totalContacts, setTotalContacts] = useState(0);
	const [totalPages, setTotalPages] = useState(1);
	const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
	const [isSmsDialogOpen, setIsSmsDialogOpen] = useState(false);
	const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

	const {
		data: allContactsResponse,
		isFetching,
		refetch,
	} = useApiQuery<Response<PaginatedResponse>>(
		["all-contacts", page.toString(), limit.toString(), verificationStatus],
		`/contacts/all-contacts?page=${page}&limit=${limit}&verificationStatus=${verificationStatus}`
	);

	useEffect(() => {
		if (allContactsResponse?.data?.meta) {
			setTotalContacts(allContactsResponse.data.meta.total);
			setTotalPages(allContactsResponse.data.meta.totalPages);
		}
	}, [allContactsResponse]);

	const columns: ColumnDef<Contact>[] = [
		{
			accessorKey: "name",
			header: "Name",
			cell: ({ row }) => {
				const contact = row.original;
				return (
					<Link
						href={`/contacts/${contact.contactList.id}/contact-view/${contact.id}`}
						className="hover:underline text-primary"
					>
						{contact.name || "No Name"}
					</Link>
				);
			},
		},
		{
			accessorKey: "email",
			header: "Email",
		},
		{
			accessorKey: "contactList.name",
			header: "Contact List",
			cell: ({ row }) => {
				return <span>{row.original.contactList?.name || "N/A"}</span>;
			},
		},
		{
			accessorKey: "isVerified",
			header: "Verification Status",
			cell: ({ row }) => {
				const isVerified = row.original.isVerified;
				return (
					<Badge variant={isVerified ? "default" : "secondary"}>
						{isVerified ? "Verified" : "Unverified"}
					</Badge>
				);
			},
		},
		{
			accessorKey: "createdAt",
			header: "Created At",
			cell: ({ row }) => {
				return (
					<span>{new Date(row.original.createdAt).toLocaleDateString()}</span>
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
							<Link
								href={`/contacts/${contact.contactList.id}/contact-view/${contact.id}`}
								className="w-full"
							>
								<DropdownMenuItem className="flex items-center gap-2">
									<Eye className="h-4 w-4" />
									View Contact Details
								</DropdownMenuItem>
							</Link>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onClick={() => {
									setSelectedContact(contact);
									setIsEmailDialogOpen(true);
								}}
								className="flex items-center gap-2"
							>
								<Mail className="h-4 w-4" />
								Send Email
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setSelectedContact(contact);
									setIsSmsDialogOpen(true);
								}}
								className="flex items-center gap-2"
								disabled={!contact.phoneNumber}
							>
								<MessageSquare className="h-4 w-4" />
								Send SMS
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	const handlePageChange = (newPage: number) => {
		setPage(newPage);
	};

	const handleLimitChange = (newLimit: number) => {
		setLimit(newLimit);
		setPage(1); // Reset to first page when changing limit
	};

	const handleVerificationStatusChange = (newStatus: string) => {
		setVerificationStatus(newStatus);
		setPage(1); // Reset to first page when changing filter
	};

	const filterComponent = (
		<div className="flex space-x-2">
			<Select
				value={verificationStatus}
				onValueChange={handleVerificationStatusChange}
			>
				<SelectTrigger className="w-[180px]">
					<SelectValue placeholder="Verification Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All</SelectItem>
					<SelectItem value="verified">Verified</SelectItem>
					<SelectItem value="unverified">Unverified</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="All Contacts" backButton />

			<DataTable
				title={`Total Contacts: ${totalContacts}`}
				columns={columns}
				data={allContactsResponse?.data?.data ?? []}
				filterComponent={filterComponent}
				refresh={refetch}
				loading={isFetching}
				pagination={{
					currentPage: page,
					totalPages: totalPages,
					onPageChange: handlePageChange,
					pageSize: limit,
					onPageSizeChange: handleLimitChange,
				}}
			/>

			{/* Use the reusable dialog components */}
			<EmailDialog
				isOpen={isEmailDialogOpen}
				onClose={() => setIsEmailDialogOpen(false)}
				contact={selectedContact}
			/>

			<SmsDialog
				isOpen={isSmsDialogOpen}
				onClose={() => setIsSmsDialogOpen(false)}
				contact={selectedContact}
			/>
		</div>
	);
}
