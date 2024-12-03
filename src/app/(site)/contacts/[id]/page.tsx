"use client";

import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/pageheader";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Contact } from "@/interfaces/job";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useState } from "react";

// Add new interface for contact list details
interface ContactList {
	id: string;
	name: string;
	status: string;
	createdAt: string;
	updatedAt: string;
	contactsCount: number;
	verifiedContactsCount: number;
	contacts: Contact[];
}

export default function ContactDetails() {
	const params = useParams();
	const router = useRouter();
	const contactId = params.id as string;
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const { data: contact, isFetching } = useApiQuery<Response<ContactList>>(
		["contact", contactId],
		`/contacts/${contactId}`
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
			router.push("/contacts");
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const handleDelete = () => {
		deleteContact({ params: { id: contactId }, body: {} });
	};

	const columns: ColumnDef<Contact>[] = [
		{
			accessorKey: "name",
			header: "Name",
		},
		{
			accessorKey: "email",
			header: "Email",
		},
		{
			accessorKey: "linkedinMetadata.company",
			header: "Company",
			cell: ({ row }) => row.original.linkedinMetadata?.company || "-",
		},
		{
			accessorKey: "linkedinMetadata.country",
			header: "Country",
			cell: ({ row }) => row.original.linkedinMetadata?.country || "-",
		},
		{
			accessorKey: "isVerified",
			header: "Status",
			cell: ({ row }) => (
				<Badge variant={row.original.isVerified ? "default" : "secondary"}>
					{row.original.isVerified ? "Verified" : "Not Verified"}
				</Badge>
			),
		},
		{
			id: "actions",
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
								onClick={() => navigator.clipboard.writeText(contact.email)}
							>
								Copy Email
							</DropdownMenuItem>
							{contact.linkedinMetadata?.linkedin && (
								<>
									<DropdownMenuSeparator />
									<DropdownMenuItem>
										<a
											href={contact.linkedinMetadata.linkedin}
											target="_blank"
											rel="noopener noreferrer"
											className="w-full"
										>
											View LinkedIn Profile
										</a>
									</DropdownMenuItem>
								</>
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	if (isFetching) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
				<PageHeader title="Contact Details" />
				<div className="w-full h-full flex items-center justify-center">
					Loading...
				</div>
			</div>
		);
	}

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<div className="w-full flex items-center justify-between">
				<Button variant="ghost" className="gap-2" onClick={() => router.back()}>
					<ArrowLeft className="h-4 w-4" />
					Back to Contacts
				</Button>
				<Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>
					Delete List
				</Button>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
				{/* Contact List Information */}
				<Card>
					<CardHeader>
						<CardTitle>Contact List Information</CardTitle>
						<CardDescription>Contact list details</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">Name</p>
							<p className="font-medium">{contact?.data.name}</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">Status</p>
							<Badge
								variant={
									contact?.data.status === "active" ? "default" : "secondary"
								}
							>
								{contact?.data.status}
							</Badge>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">Created At</p>
							<p className="font-medium">
								{new Date(contact?.data.createdAt || "").toLocaleDateString()}
							</p>
						</div>
					</CardContent>
				</Card>

				{/* Statistics */}
				<Card>
					<CardHeader>
						<CardTitle>Statistics</CardTitle>
						<CardDescription>Contact list statistics</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">Total Contacts</p>
							<p className="font-medium">{contact?.data.contactsCount}</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">Verified Contacts</p>
							<p className="font-medium">
								{contact?.data.verifiedContactsCount}
							</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">Verification Rate</p>
							<p className="font-medium">
								{contact?.data.contactsCount
									? Math.round(
											(contact.data.verifiedContactsCount /
												contact.data.contactsCount) *
												100
									  )
									: 0}
								%
							</p>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Contacts Table */}
			<DataTable
				title="Contacts"
				columns={columns}
				data={contact?.data.contacts ?? []}
				loading={isFetching}
			/>

			<AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to delete this contact list?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will delete the contact list and all associated
							contacts. This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
							{isDeleting ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
