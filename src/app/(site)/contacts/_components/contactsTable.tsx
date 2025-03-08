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
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Divide, MoreHorizontal, Mail, MessageSquare } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { IoCloudUploadOutline } from "react-icons/io5";
import CSVUploadDialog from "./csvUploadDialog";
import { FaListUl } from "react-icons/fa";
import EmailDialog from "./email-dialog";
import SmsDialog from "./sms-dialog";

interface Contact {
	id: string;
	name: string;
	totalCount: number;
	status: "active" | "processing";
	type: "scraped" | "manual";
	phoneNumber?: string;
}

export function ContactsTable() {
	const [status, setStatus] = useState("all");
	const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
	const [editingContact, setEditingContact] = useState<Contact | null>(null);
	const [newName, setNewName] = useState("");
	const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
	const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
	const [isSmsDialogOpen, setIsSmsDialogOpen] = useState(false);
	const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const {
		data: contactsSummary,
		isFetching,
		refetch,
	} = useApiQuery<Response<Contact[]>>(
		["contacts-summary"],
		"/contacts/summary"
	);

	const { mutate: deleteContact, isPending: isDeleting } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/contacts/${params.id}`, "DELETE", {
		onSuccess: () => {
			toast({
				title: "Contact list deleted",
				description: "The contact list has been deleted successfully.",
			});
			refetch();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: updateContact, isPending: isUpdating } = useApiMutation<
		unknown,
		{ name: string },
		{ id: string }
	>((params) => `/contacts/${params.id}`, "PATCH", {
		onSuccess: () => {
			toast({
				title: "Contact list updated",
				description: "The contact list has been updated successfully.",
			});
			setEditingContact(null);
			refetch();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const handleDeleteConfirm = () => {
		if (contactToDelete) {
			deleteContact({ params: { id: contactToDelete.id }, body: {} });
			setContactToDelete(null);
		}
	};

	const handleUpdateName = (contact: Contact) => {
		if (!newName.trim()) {
			toast({
				title: "Invalid name",
				description: "Please enter a valid name for the contact list.",
				variant: "destructive",
			});
			return;
		}

		updateContact({
			params: { id: contact.id },
			body: { name: newName.trim() },
		});
	};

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
				if (editingContact?.id === contact.id) {
					return (
						<div className="flex items-center gap-2">
							<Input
								key={contact.id}
								autoFocus
								value={newName}
								onChange={(e) => setNewName(e.target.value)}
								className="h-8"
								placeholder="Enter new name"
							/>
							<Button
								variant="ghost"
								size="sm"
								onClick={() => handleUpdateName(contact)}
								disabled={isUpdating}
							>
								Save
							</Button>
							<Button
								variant="ghost"
								size="sm"
								onClick={() => setEditingContact(null)}
							>
								Cancel
							</Button>
						</div>
					);
				}

				return (
					<Link
						href={`/contacts/${contact.id}`}
						className="capitalize hover:underline"
					>
						{truncateText(contact.name, 50)}
					</Link>
				);
			},
		},
		{
			accessorKey: "totalCount",
			header: "Total Count",
		},
		{
			accessorKey: "type",
			header: "Type",
			cell: ({ row }) => {
				return <p className="capitalize">{row.original.type}</p>;
			},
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
							<DropdownMenuItem
								onClick={() => navigator.clipboard.writeText(contact.id)}
							>
								Copy ID
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onClick={() => {
									setEditingContact(contact);
									setNewName(contact.name);
								}}
							>
								Edit Name
							</DropdownMenuItem>
							<Link href={`/contacts/${contact.id}`}>
								<DropdownMenuItem>View Details</DropdownMenuItem>
							</Link>
							<Link href={`/contacts/${contact.id}/webhooks`}>
								<DropdownMenuItem>Webhooks</DropdownMenuItem>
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
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onClick={() => setContactToDelete(contact)}
								className="text-destructive"
							>
								Delete List
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	const filteredData = contactsSummary?.data.filter((contact: Contact) =>
		status.toLowerCase() === "all"
			? true
			: contact.status.toLowerCase() === status.toLowerCase()
	);

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={status} onValueChange={setStatus}>
				<SelectTrigger className="w-[150px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All</SelectItem>
					<SelectItem value="active">Active</SelectItem>
					<SelectItem value="processing">Processing</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);

	return (
		<>
			<DataTable
				title="Contacts List"
				columns={columns}
				data={filteredData ?? []}
				filterComponent={filterComponent}
				refresh={refetch}
				loading={isFetching}
				action={
					<div className="flex items-center gap-2">
						<Link href="/contacts/all">
							<Button variant="outline" className="flex items-center gap-2">
								<FaListUl className="h-4 w-4" />
								View All Contacts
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
			<CSVUploadDialog
				isOpen={isUploadDialogOpen}
				onClose={() => setIsUploadDialogOpen(false)}
				onSuccess={refetch}
			/>
			<AlertDialog
				open={!!contactToDelete}
				onOpenChange={() => setContactToDelete(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to delete the contact list "
							{contactToDelete?.name}"?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will delete the contact list and all associated
							contacts. This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleDeleteConfirm}
							disabled={isDeleting}
						>
							{isDeleting ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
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
		</>
	);
}
