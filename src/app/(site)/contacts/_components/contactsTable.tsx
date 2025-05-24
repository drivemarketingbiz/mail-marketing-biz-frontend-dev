"use client";

import { useState, useEffect, useCallback } from "react";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Eye,
	Mail,
	MessageSquare,
	MoreHorizontal,
	TagIcon,
} from "lucide-react";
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

import EmailDialog from "../_components/email-dialog";
import SmsDialog from "../_components/sms-dialog";
import { StatusDropdown } from "../_components/status-dropdown";
import Link from "next/link";
import { Contact, ContactStatus } from "@/interfaces/contact";
import { Skeleton } from "@/components/ui/skeleton";
import { FaListUl } from "react-icons/fa";
import { IoCloudUploadOutline } from "react-icons/io5";
import CSVUploadDialog from "./csvUploadDialog";

interface PaginatedResponse {
	data: Contact[];
	meta: {
		total: number;
		page: number;
		limit: number;
		totalPages: number;
	};
}

export default function ContactsTable() {
	const [verificationStatus, setVerificationStatus] = useState("all");
	const [statusFilter, setStatusFilter] = useState<string | null>(null);
	const [page, setPage] = useState(1);
	const [limit, setLimit] = useState(10);
	const [totalContacts, setTotalContacts] = useState(0);
	const [totalPages, setTotalPages] = useState(1);
	const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
	const [isSmsDialogOpen, setIsSmsDialogOpen] = useState(false);
	const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
	const [contacts, setContacts] = useState<Contact[]>([]);
	const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);

	const queryString = `/contacts/all-contacts?page=${page}&limit=${limit}&verificationStatus=${verificationStatus}${
		statusFilter ? `&statusId=${statusFilter}` : ""
	}`;

	const {
		data: allContactsResponse,
		isFetching,
		refetch,
	} = useApiQuery<Response<PaginatedResponse>>(
		[
			"all-contacts",
			page.toString(),
			limit.toString(),
			verificationStatus,
			statusFilter || "null",
		],
		queryString
	);

	const { data: statusesResponse, isFetching: isLoadingStatuses } = useApiQuery<
		Response<ContactStatus[]>
	>(["contact-statuses"], "/contacts/statuses");

	useEffect(() => {
		if (allContactsResponse?.data) {
			setContacts(allContactsResponse.data.data);

			if (allContactsResponse.data.meta) {
				setTotalContacts(allContactsResponse.data.meta.total);
				setTotalPages(allContactsResponse.data.meta.totalPages);
			}
		}
	}, [allContactsResponse]);

	// Handle status change for a contact
	const handleStatusChange = useCallback(
		(contactId: string, newStatus: ContactStatus | null) => {
			setContacts((prevContacts) =>
				prevContacts.map((contact) =>
					contact.id === contactId
						? { ...contact, status: newStatus || undefined }
						: contact
				)
			);
		},
		[]
	);

	const truncateText = (text: string, maxLength: number) => {
		if (text.length <= maxLength) return text;
		return text.slice(0, maxLength) + "...";
	};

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
			accessorKey: "phoneNumber",
			header: "Phone Number",
			cell: ({ row }) => row.original.phoneNumber || "-",
		},
		{
			accessorKey: "contactList.name",
			header: "Contact List",
			cell: ({ row }) => {
				const listName = row.original.contactList?.name || "N/A";
				const contactListId = row.original.contactList?.id;

				if (!contactListId) {
					return <span>{listName}</span>;
				}

				return (
					<Link
						href={`/contacts/${contactListId}`}
						className="hover:underline text-primary"
						title={listName}
					>
						{truncateText(listName, 30)}
					</Link>
				);
			},
		},
		{
			accessorKey: "status",
			header: "Status",
			cell: ({ row }) => {
				const contact = row.original;
				return (
					<div className="w-[150px]">
						<StatusDropdown
							contactId={contact.id}
							currentStatus={contact.status}
							onStatusChange={(newStatus) =>
								handleStatusChange(contact.id, newStatus)
							}
						/>
					</div>
				);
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

	const handleStatusFilterChange = (newStatus: string) => {
		setStatusFilter(newStatus === "all" ? null : newStatus);
		setPage(1); // Reset to first page when changing filter
	};

	const filterComponent = (
		<div className="flex flex-col sm:flex-row gap-2">
			<Select
				value={verificationStatus}
				onValueChange={handleVerificationStatusChange}
				disabled={isFetching}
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

			<Select
				value={statusFilter || "all"}
				onValueChange={handleStatusFilterChange}
				disabled={isLoadingStatuses || isFetching}
			>
				<SelectTrigger className="w-[180px]">
					{isLoadingStatuses ? (
						<Skeleton className="h-4 w-full" />
					) : (
						<SelectValue placeholder="Status" />
					)}
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Statuses</SelectItem>
					{statusesResponse?.data?.map((status) => (
						<SelectItem key={status.id} value={status.id}>
							<div className="flex items-center gap-2">
								<div
									className="w-2 h-2 rounded-full"
									style={{ backgroundColor: status.color }}
								/>
								{status.name}
							</div>
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);

	return (
		<>
			<DataTable
				title={`Total Contacts: ${totalContacts}`}
				columns={columns}
				data={contacts}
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
				action={
					<div className="flex items-center gap-2">
						<Link href="/contacts/lists">
							<Button variant="outline" className="flex items-center gap-2">
								<FaListUl className="h-4 w-4" />
								View Contact Lists
							</Button>
						</Link>
						<Link href="/contacts/status-management">
							<Button
								variant="outline"
								size="sm"
								className="flex items-center gap-2"
							>
								<TagIcon className="h-4 w-4" />
								Status Management
							</Button>
						</Link>
						<Button
							size="sm"
							icon={<IoCloudUploadOutline />}
							onClick={() => setIsUploadDialogOpen(true)}
						>
							Import CSV
						</Button>
					</div>
				}
			/>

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

			<CSVUploadDialog
				isOpen={isUploadDialogOpen}
				onClose={() => setIsUploadDialogOpen(false)}
				onSuccess={refetch}
			/>
		</>
	);
}
