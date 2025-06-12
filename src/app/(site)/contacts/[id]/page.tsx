"use client";

import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/pageheader";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Contact, Username } from "@/interfaces/job";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	ArrowLeft,
	Download,
	WebhookIcon,
	MoreHorizontal,
	Mail,
	MessageSquare,
} from "lucide-react";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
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
import { useState, useCallback } from "react";
import CSVUploadDialog from "../_components/csvUploadDialog";
import { IoCloudUploadOutline, IoCloudDownloadOutline } from "react-icons/io5";
import Link from "next/link";
import { formatDate, convertUsernamesToCsv } from "@/lib/utils";
import EmailDialog from "../_components/email-dialog";
import SmsDialog from "../_components/sms-dialog";
import { Contact as ContactDialogType } from "@/interfaces/contact";
import { StatusDropdown } from "../_components/status-dropdown";
import { ContactStatus } from "@/interfaces/contact";
import { ClipLoader } from "react-spinners";
import { useUserPlan } from "@/hooks/useUserPlan";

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
	usernames?: Username[];
}

// Helper function to convert contacts to CSV
function convertToCSV(contacts: Contact[]) {
	// Define CSV headers
	const headers = [
		"Name",
		"Email",
		"Phone Number",
		"Company",
		"Country",
		"Position",
		"LinkedIn URL",
		"Verification Status",
	];

	// Convert contacts to CSV rows
	const rows = contacts.map((contact) => [
		contact.name || "",
		contact.email || "",
		contact.phoneNumber || "",
		contact.linkedinMetadata?.company || "",
		contact.linkedinMetadata?.country || "",
		contact.linkedinMetadata?.position || "",
		contact.linkedinMetadata?.linkedin || "",
		contact.isVerified ? "Verified" : "Not Verified",
	]);

	// Combine headers and rows
	return [
		headers.join(","),
		...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
	].join("\n");
}

const EmailDialogWrapper = ({
	isOpen,
	onClose,
	contact,
	contactListId,
}: {
	isOpen: boolean;
	onClose: () => void;
	contact: Contact | null;
	contactListId: string;
}) => {
	if (!contact)
		return <EmailDialog isOpen={isOpen} onClose={onClose} contact={null} />;

	// Convert Contact from job interface to Contact from contact interface
	const convertedContact: ContactDialogType = {
		id: contact.id,
		name: contact.name,
		email: contact.email,
		phoneNumber: contact.phoneNumber || undefined,
		isVerified: contact.isVerified,
		contactList: {
			id: contactListId,
			name: "",
		},
		createdAt: new Date().toISOString(),
	};

	return (
		<EmailDialog isOpen={isOpen} onClose={onClose} contact={convertedContact} />
	);
};

const SmsDialogWrapper = ({
	isOpen,
	onClose,
	contact,
	contactListId,
}: {
	isOpen: boolean;
	onClose: () => void;
	contact: Contact | null;
	contactListId: string;
}) => {
	if (!contact)
		return <SmsDialog isOpen={isOpen} onClose={onClose} contact={null} />;

	// Convert Contact from job interface to Contact from contact interface
	const convertedContact: ContactDialogType = {
		id: contact.id,
		name: contact.name,
		email: contact.email,
		phoneNumber: contact.phoneNumber || undefined,
		isVerified: contact.isVerified,
		contactList: {
			id: contactListId,
			name: "",
		},
		createdAt: new Date().toISOString(),
	};

	return (
		<SmsDialog isOpen={isOpen} onClose={onClose} contact={convertedContact} />
	);
};

export default function ContactDetails() {
	const params = useParams();
	const router = useRouter();
	const contactId = params.id as string;
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
	const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
	const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
	const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
	const [isSmsDialogOpen, setIsSmsDialogOpen] = useState(false);
	const { isFreePlan } = useUserPlan();

	const {
		data: contact,
		isFetching,
		refetch,
	} = useApiQuery<Response<ContactList>>(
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
			refetch();
			router.push("/contacts");
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: deleteSingleContact, isPending: isDeletingContact } =
		useApiMutation<unknown, {}, { id: string }>(
			(params) => `/contacts/contact/${params.id}`,
			"DELETE",
			{
				onSuccess: () => {
					toast({
						title: "Contact deleted",
						description: "The contact has been deleted successfully.",
					});
					refetch();
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const handleDelete = () => {
		deleteContact({ params: { id: contactId }, body: {} });
	};

	const handleDeleteContact = () => {
		if (contactToDelete) {
			deleteSingleContact({ params: { id: contactToDelete.id }, body: {} });
			setContactToDelete(null);
		}
	};

	const handleDownloadCSV = () => {
		if (!contact?.data.contacts.length) {
			toast({
				title: "No contacts to download",
				description: "This contact list is empty.",
				variant: "destructive",
			});
			return;
		}

		const csv = convertToCSV(contact.data.contacts);
		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const link = document.createElement("a");
		const url = URL.createObjectURL(blob);

		link.setAttribute("href", url);
		link.setAttribute("download", `${contact.data.name}-contacts.csv`);
		link.style.visibility = "hidden";
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	const handleDownloadUsernames = () => {
		if (!contact?.data.usernames?.length) {
			toast({
				title: "No usernames to download",
				description: "This contact list has no usernames to export.",
				variant: "destructive",
			});
			return;
		}

		const csvContent = convertUsernamesToCsv(contact.data.usernames);
		const blob = new Blob([csvContent], { type: "text/csv" });
		const url = window.URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${contact.data.name}-usernames.csv`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		window.URL.revokeObjectURL(url);
	};

	const handleStatusChange = useCallback(
		(contactId: string, newStatus: ContactStatus | null) => {
			// Update the contact in the UI
			if (contact?.data) {
				const updatedContacts = contact.data.contacts.map((c) =>
					c.id === contactId
						? ({ ...c, status: newStatus || undefined } as any)
						: c
				);

				// Update the contact list data
				contact.data.contacts = updatedContacts;
			}
		},
		[contact]
	);

	const columns: ColumnDef<Contact>[] = [
		{
			accessorKey: "name",
			header: "Name",
			cell: ({ row }) => {
				const contact = row.original;
				return (
					<Link
						href={`/contacts/${contactId}/contact-view/${contact.id}`}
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
			accessorKey: "notes",
			header: "Notes",
			cell: ({ row }) => {
				const notes = row.original.notes;
				if (!notes) return "-";

				// Truncate notes if they're too long
				return notes.length > 50 ? (
					<span title={notes}>{notes.substring(0, 50)}...</span>
				) : (
					notes
				);
			},
		},
		{
			accessorKey: "source",
			header: "Source",
			cell: ({ row }) => {
				const source = row.original.source.replace(/_/g, " ");
				return <p className="capitalize">{source}</p>;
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
							currentStatus={(contact as any).status}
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
			header: "Verification",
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
							<DropdownMenuSeparator />
							<Link
								href={`/contacts/${contactId}/contact-view/${contact.id}`}
								className="w-full"
							>
								<DropdownMenuItem>View Contact Details</DropdownMenuItem>
							</Link>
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
								Delete Contact
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	const usernamesColumns: ColumnDef<Username>[] = [
		{
			accessorKey: "name",
			header: "Name",
		},
		{
			accessorKey: "username",
			header: "Username",
		},
		{
			accessorKey: "instagramId",
			header: "Instagram ID",
		},
		{
			accessorKey: "createdAt",
			header: "Created At",
			cell: ({ row }) => {
				return formatDate(new Date(row.original.createdAt));
			},
		},
	];

	if (isFetching) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
				<PageHeader title="Contact Details" />
				<div className="w-full h-full flex items-center justify-center">
					<ClipLoader size={30} color="hsl(var(--primary))" />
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
				<div className="flex gap-2">
					<Link href={`/contacts/${params.id}/webhooks`}>
						<Button variant="outline" className="gap-2">
							<WebhookIcon className="h-4 w-4" />
							Webhooks
						</Button>
					</Link>
					<Button
						variant="outline"
						className="gap-2"
						onClick={() => setIsUploadDialogOpen(true)}
					>
						<IoCloudUploadOutline className="h-4 w-4" />
						Import CSV
					</Button>
					{!isFreePlan && (
						<Button
							variant="outline"
							className="gap-2"
							onClick={handleDownloadCSV}
							disabled={!contact?.data.contacts.length}
						>
							<Download className="h-4 w-4" />
							Download CSV
						</Button>
					)}
					<Button
						variant="destructive"
						onClick={() => setShowDeleteDialog(true)}
					>
						Delete List
					</Button>
				</div>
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

			<DataTable
				title="Contacts"
				columns={columns}
				data={contact?.data.contacts ?? []}
				loading={isFetching}
				refresh={refetch}
			/>

			{contact?.data.usernames && contact?.data.usernames.length > 0 && (
				<DataTable
					title="Usernames"
					columns={usernamesColumns}
					data={contact?.data.usernames ?? []}
					loading={isFetching}
					refresh={refetch}
					action={
						!isFreePlan ? (
							<Button
								size="sm"
								variant="outline"
								onClick={handleDownloadUsernames}
								icon={<IoCloudDownloadOutline />}
							>
								Download CSV
							</Button>
						) : undefined
					}
				/>
			)}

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

			<AlertDialog
				open={!!contactToDelete}
				onOpenChange={(open) => !open && setContactToDelete(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to delete this contact?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will permanently delete the contact{" "}
							{contactToDelete?.name} ({contactToDelete?.email}). This action
							cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleDeleteContact}
							disabled={isDeletingContact}
						>
							{isDeletingContact ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<CSVUploadDialog
				isOpen={isUploadDialogOpen}
				onClose={() => setIsUploadDialogOpen(false)}
				onSuccess={() => {
					refetch();
				}}
				mode="import"
				existingListId={contactId}
			/>

			<EmailDialogWrapper
				isOpen={isEmailDialogOpen}
				onClose={() => setIsEmailDialogOpen(false)}
				contact={selectedContact}
				contactListId={contactId}
			/>

			<SmsDialogWrapper
				isOpen={isSmsDialogOpen}
				onClose={() => setIsSmsDialogOpen(false)}
				contact={selectedContact}
				contactListId={contactId}
			/>
		</div>
	);
}
