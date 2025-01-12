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
import { MoreHorizontal } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Contact {
	id: string;
	name: string;
	totalCount: number;
	status: "active" | "inactive" | "pending";
	type: "scraped" | "manual";
}

export function ContactsTable() {
	const [status, setStatus] = useState("active");
	const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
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

	const handleDeleteConfirm = () => {
		if (contactToDelete) {
			deleteContact({ params: { id: contactToDelete.id }, body: {} });
			setContactToDelete(null);
		}
	};

	const truncateText = (text: string, maxLength: number) => {
		if (text.length <= maxLength) return text;
		return text.slice(0, maxLength) + "...";
	};

	const columns: ColumnDef<Contact>[] = [
		{
			accessorKey: "name",
			header: "Name",
			cell: ({ row }) => (
				<span className="capitalize">
					{truncateText(row.original.name, 50)}
				</span>
			),
		},
		{
			accessorKey: "totalCount",
			header: "Total Count",
		},
		{
			accessorKey: "type",
			header: "Type",
			cell: ({ row }) => {
				return (
					<p className="capitalize">
						{row.original.type === "scraped" ? "Scraped" : "Manual"}
					</p>
				);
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
			accessorKey: "actions",
			header: "Actions",
			cell: ({ row }) => {
				return (
					<div className="flex items-center justify-end">
						<DropdownMenu>
							<DropdownMenuTrigger
								asChild
								className="flex items-center justify-center"
							>
								<Button variant="ghost" className="h-8 w-8 p-0 mr-auto">
									<span className="sr-only">Open menu</span>
									<MoreHorizontal className="h-4 w-4" />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								<DropdownMenuLabel>Actions</DropdownMenuLabel>
								<DropdownMenuItem
									onClick={() => navigator.clipboard.writeText(row.original.id)}
								>
									Copy ID
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<Link href={`/contacts/${row.original.id}`}>
									<DropdownMenuItem>View Details</DropdownMenuItem>
								</Link>
								<DropdownMenuItem
									onClick={() => setContactToDelete(row.original)}
									className="text-destructive"
								>
									Delete List
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);
			},
		},
	];

	const filteredData = contactsSummary?.data.filter(
		(contact: Contact) => contact.status.toLowerCase() === status.toLowerCase()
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
		<>
			<DataTable
				title="Contacts List"
				columns={columns}
				data={filteredData ?? []}
				filterComponent={filterComponent}
				refresh={refetch}
				loading={isFetching}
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
		</>
	);
}
