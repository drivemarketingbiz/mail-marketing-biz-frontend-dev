"use client";

import { useState, useEffect } from "react";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import PageHeader from "@/components/pageheader";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { MdEmail } from "react-icons/md";
import { FaSms } from "react-icons/fa";
import { MoreHorizontal } from "lucide-react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { ToastAction } from "@/components/ui/toast";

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

interface EmailConnection {
	id: string;
	name: string;
	senderEmail: string;
	isDefault: boolean;
	isActive: boolean;
}

export default function AllContacts() {
	const [verificationStatus, setVerificationStatus] = useState("all");
	const [page, setPage] = useState(1);
	const [limit, setLimit] = useState(10);
	const [totalContacts, setTotalContacts] = useState(0);
	const [totalPages, setTotalPages] = useState(1);
	const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
	const [isSmsDialogOpen, setIsSmsDialogOpen] = useState(false);
	const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
	const [smsMessage, setSmsMessage] = useState("");
	const [emailSubject, setEmailSubject] = useState("");
	const [emailMessage, setEmailMessage] = useState("");
	const [smsError, setSmsError] = useState<string | null>(null);
	const [emailError, setEmailError] = useState<string | null>(null);
	const [selectedEmailConnection, setSelectedEmailConnection] = useState<
		string | null
	>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const {
		data: allContactsResponse,
		isFetching,
		refetch,
	} = useApiQuery<Response<PaginatedResponse>>(
		["all-contacts", page.toString(), limit.toString(), verificationStatus],
		`/contacts/all-contacts?page=${page}&limit=${limit}&verificationStatus=${verificationStatus}`
	);

	const { data: emailConnectionsResponse } = useApiQuery<
		Response<EmailConnection[]>
	>(["email-connections"], "/email-connections");

	const { mutate: sendSms, isPending: isSendingSms } = useApiMutation<
		{
			data: {
				success: boolean;
				message: string;
				details?: {
					contactName: string;
					phoneNumber: string;
					messageLength: number;
				};
			};
		},
		{ message: string },
		{ id: string }
	>((params) => `/contacts/${params.id}/send-sms`, "POST", {
		onSuccess: (data) => {
			toast({
				title: "SMS Sent Successfully! 📱",
			});

			setIsSmsDialogOpen(false);
			setSmsMessage("");
			setSmsError(null);
		},
		onError: (error) => {
			const errorMessage =
				error.response?.data?.meta?.errors?.[0] || error.message;
			setSmsError(errorMessage);
		},
	});

	const { mutate: sendEmail, isPending: isSendingEmail } = useApiMutation<
		{
			data: {
				success: boolean;
				message: string;
				details?: {
					contactName: string;
					email: string;
					connectionName: string;
					senderEmail: string;
					subject: string;
					messagePreview: string;
				};
			};
		},
		{ subject: string; message: string; emailConnectionId?: string },
		{ id: string }
	>((params) => `/contacts/${params.id}/send-email`, "POST", {
		onSuccess: (data) => {
			toast({
				title: "Email Sent Successfully! ✉️",
			});
			setIsEmailDialogOpen(false);
			setEmailSubject("");
			setEmailMessage("");
			setEmailError(null);
			setSelectedEmailConnection(null);
		},
		onError: (error) => {
			const errorMessage =
				error.response?.data?.meta?.errors?.[0] || error.message;
			setEmailError(errorMessage);

			console.error("Email sending error:", error);
		},
	});

	useEffect(() => {
		if (allContactsResponse?.data?.meta) {
			setTotalContacts(allContactsResponse.data.meta.total);
			setTotalPages(allContactsResponse.data.meta.totalPages);
		}
	}, [allContactsResponse]);

	useEffect(() => {
		if (!isSmsDialogOpen) {
			setSmsError(null);
		}
	}, [isSmsDialogOpen]);

	useEffect(() => {
		if (!isEmailDialogOpen) {
			setEmailError(null);
		}
	}, [isEmailDialogOpen]);

	useEffect(() => {
		if (isEmailDialogOpen && emailConnectionsResponse?.data) {
			const defaultConnection = emailConnectionsResponse.data.find(
				(conn) => conn.isDefault && conn.isActive
			);
			if (defaultConnection) {
				setSelectedEmailConnection(defaultConnection.id);
			} else if (emailConnectionsResponse.data.length > 0) {
				const firstActive = emailConnectionsResponse.data.find(
					(conn) => conn.isActive
				);
				if (firstActive) {
					setSelectedEmailConnection(firstActive.id);
				}
			}
		}
	}, [isEmailDialogOpen, emailConnectionsResponse]);

	const handleSendSms = () => {
		if (!selectedContact) return;

		sendSms({
			params: { id: selectedContact.id },
			body: { message: smsMessage },
		});
	};

	const handleSendEmail = () => {
		if (!selectedContact) return;

		const payload: {
			subject: string;
			message: string;
			emailConnectionId?: string;
		} = {
			subject: emailSubject,
			message: emailMessage,
		};

		if (selectedEmailConnection) {
			payload.emailConnectionId = selectedEmailConnection;
		}

		sendEmail({
			params: { id: selectedContact.id },
			body: payload,
		});
	};

	const columns: ColumnDef<Contact>[] = [
		{
			accessorKey: "name",
			header: "Name",
			cell: ({ row }) => {
				return <span>{row.original.name}</span>;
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
							<DropdownMenuItem
								onClick={() => {
									setSelectedContact(contact);
									setIsEmailDialogOpen(true);
								}}
								className="flex items-center gap-2"
							>
								<MdEmail className="h-4 w-4" />
								Send Email
							</DropdownMenuItem>
							{contact.phoneNumber && (
								<DropdownMenuItem
									onClick={() => {
										setSelectedContact(contact);
										setIsSmsDialogOpen(true);
									}}
									className="flex items-center gap-2"
								>
									<FaSms className="h-4 w-4" />
									Send SMS
								</DropdownMenuItem>
							)}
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

			{/* SMS Dialog */}
			<Dialog open={isSmsDialogOpen} onOpenChange={setIsSmsDialogOpen}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>Send SMS to {selectedContact?.name}</DialogTitle>
						<DialogDescription>
							Send a text message to{" "}
							{selectedContact?.phoneNumber || "this contact"}.
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div className="grid grid-cols-1 gap-2">
							<label htmlFor="sms-message" className="text-sm font-medium">
								Message
							</label>
							<Textarea
								id="sms-message"
								placeholder="Type your message here..."
								value={smsMessage}
								onChange={(e) => setSmsMessage(e.target.value)}
								className={`min-h-[150px] ${smsError ? "border-red-500" : ""}`}
							/>
						</div>
						{smsError && (
							<div className="bg-red-50 border border-red-200 rounded-md p-3 text-red-600 text-sm">
								<p className="font-medium">Error sending SMS</p>
								<p>{smsError}</p>
								<p className="mt-1 text-xs">
									Please check that the phone number is valid and try again.
								</p>
							</div>
						)}
					</div>
					<DialogFooter className="flex flex-col sm:flex-row gap-2">
						<Button
							variant="outline"
							onClick={() => setIsSmsDialogOpen(false)}
							className="sm:w-auto w-full"
						>
							Cancel
						</Button>
						<Button
							onClick={handleSendSms}
							disabled={!smsMessage.trim() || isSendingSms}
							className="sm:w-auto w-full"
						>
							{isSendingSms ? "Sending..." : "Send SMS"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Email Dialog */}
			<Dialog open={isEmailDialogOpen} onOpenChange={setIsEmailDialogOpen}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>Send Email to {selectedContact?.name}</DialogTitle>
						<DialogDescription>
							Send an email to {selectedContact?.email || "this contact"}.
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						{emailConnectionsResponse?.data &&
						emailConnectionsResponse.data.length > 0 ? (
							<div className="grid grid-cols-1 gap-2">
								<label
									htmlFor="email-connection"
									className="text-sm font-medium"
								>
									Send from
								</label>
								<Select
									value={selectedEmailConnection || ""}
									onValueChange={setSelectedEmailConnection}
								>
									<SelectTrigger
										id="email-connection"
										className={
											emailError && !selectedEmailConnection
												? "border-red-500"
												: ""
										}
									>
										<SelectValue placeholder="Select an email connection" />
									</SelectTrigger>
									<SelectContent>
										{emailConnectionsResponse.data
											.filter((conn) => conn.isActive)
											.map((connection) => (
												<SelectItem key={connection.id} value={connection.id}>
													{connection.name} ({connection.senderEmail})
													{connection.isDefault && " (Default)"}
												</SelectItem>
											))}
									</SelectContent>
								</Select>
							</div>
						) : (
							<div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 text-yellow-800 text-sm">
								<p className="font-medium">No email connections found</p>
								<p>Please set up an email connection in settings first.</p>
							</div>
						)}
						<div className="grid grid-cols-1 gap-2">
							<label htmlFor="subject" className="text-sm font-medium">
								Subject
							</label>
							<Input
								id="subject"
								value={emailSubject}
								onChange={(e) => setEmailSubject(e.target.value)}
								className={emailError ? "border-red-500" : ""}
							/>
						</div>
						<div className="grid grid-cols-1 gap-2">
							<label htmlFor="message" className="text-sm font-medium">
								Message
							</label>
							<Textarea
								id="message"
								placeholder="Type your message here..."
								value={emailMessage}
								onChange={(e) => setEmailMessage(e.target.value)}
								className={`min-h-[150px] ${
									emailError ? "border-red-500" : ""
								}`}
							/>
						</div>
						{emailError && (
							<div className="bg-red-50 border border-red-200 rounded-md p-3 text-red-600 text-sm">
								<p className="font-medium">Error sending email</p>
								<p>{emailError}</p>
							</div>
						)}
					</div>
					<DialogFooter className="flex flex-col sm:flex-row gap-2">
						<Button
							variant="outline"
							onClick={() => setIsEmailDialogOpen(false)}
							className="sm:w-auto w-full"
						>
							Cancel
						</Button>
						<Button
							onClick={handleSendEmail}
							disabled={
								!emailSubject.trim() ||
								!emailMessage.trim() ||
								!selectedEmailConnection ||
								isSendingEmail
							}
							className="sm:w-auto w-full"
						>
							{isSendingEmail ? "Sending..." : "Send Email"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
