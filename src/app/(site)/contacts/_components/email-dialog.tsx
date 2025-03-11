"use client";

import { useState, useEffect } from "react";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Contact } from "@/interfaces/contact";
import { useToast } from "@/components/ui/use-toast";
import { ToastAction } from "@/components/ui/toast";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

interface EmailConnection {
	id: string;
	name: string;
	senderEmail: string;
	isDefault: boolean;
	isActive: boolean;
}

interface EmailDialogProps {
	isOpen: boolean;
	onClose: () => void;
	contact: Contact | null;
}

export default function EmailDialog({
	isOpen,
	onClose,
	contact,
}: EmailDialogProps) {
	const [emailSubject, setEmailSubject] = useState("");
	const [emailMessage, setEmailMessage] = useState("");
	const [emailError, setEmailError] = useState<string | null>(null);
	const [selectedEmailConnection, setSelectedEmailConnection] = useState<
		string | null
	>(null);
	const { toast } = useToast();

	// Fetch email connections
	const { data: emailConnectionsResponse } = useApiQuery<
		Response<EmailConnection[]>
	>(["email-connections"], "/email-connections");

	const { mutate: sendEmail, isPending: isSendingEmail } = useApiMutation<
		{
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
		},
		{ subject: string; message: string; emailConnectionId?: string },
		{ id: string }
	>((params) => `/contacts/${params.id}/send-email`, "POST", {
		onSuccess: (data) => {
			if (data.details) {
				const { details } = data;

				toast({
					title: "Email Sent Successfully! ✉️",
					description: (
						<div className="mt-2 space-y-2">
							<p>
								Your email has been sent to{" "}
								<span className="font-medium">{details.contactName}</span>.
							</p>
							<div className="text-xs text-muted-foreground">
								<p>Recipient: {details.email}</p>
								<p>
									From: {details.connectionName} ({details.senderEmail})
								</p>
								<p>Subject: {details.subject}</p>
								<p className="italic">"{details.messagePreview}"</p>
							</div>
						</div>
					),
					action: (
						<ToastAction altText="View" className="text-blue-600">
							Sent
						</ToastAction>
					),
				});
			} else {
				toast({
					title: "Email Sent Successfully! ✉️",
					description: data.message || "Your email has been sent.",
				});
			}

			handleClose();
		},
		onError: (error) => {
			const errorMessage =
				error.response?.data?.meta?.errors?.[0] || error.message;
			setEmailError(errorMessage);
			console.error("Email sending error:", error);
		},
	});

	// Reset selected email connection when dialog opens
	useEffect(() => {
		if (isOpen && emailConnectionsResponse?.data) {
			// Find the default connection
			const defaultConnection = emailConnectionsResponse.data.find(
				(conn) => conn.isDefault && conn.isActive
			);
			if (defaultConnection) {
				setSelectedEmailConnection(defaultConnection.id);
			} else if (emailConnectionsResponse.data.length > 0) {
				// If no default, use the first active one
				const firstActive = emailConnectionsResponse.data.find(
					(conn) => conn.isActive
				);
				if (firstActive) {
					setSelectedEmailConnection(firstActive.id);
				}
			}
		}
	}, [isOpen, emailConnectionsResponse]);

	const handleSendEmail = () => {
		if (!contact) return;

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
			params: { id: contact.id },
			body: payload,
		});
	};

	const handleClose = () => {
		setEmailSubject("");
		setEmailMessage("");
		setEmailError(null);
		setSelectedEmailConnection(null);
		onClose();
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="max-w-md">
				<DialogHeader>
					<div className="flex items-center gap-2 mb-1">
						<DialogTitle>Send Email to {contact?.name}</DialogTitle>
						{contact?.status && (
							<Badge
								className="ml-1 text-xs font-normal"
								style={{
									backgroundColor: `${contact.status.color}20`,
									color: contact.status.color,
									border: `1px solid ${contact.status.color}`,
								}}
							>
								{contact.status.name}
							</Badge>
						)}
					</div>
					<div className="flex items-center justify-between">
						<DialogDescription className="flex-1">
							Send an email to {contact?.email || "this contact"}.
						</DialogDescription>
						{contact && (
							<Button
								variant="outline"
								size="sm"
								className="ml-2 text-xs h-7 px-2 flex items-center gap-1"
								onClick={() => {
									const baseUrl = window.location.origin;
									const contactListId = contact.contactList?.id;
									window.open(
										`${baseUrl}/contacts/${contactListId}/contact-view/${contact.id}`,
										"_blank",
										"noopener,noreferrer"
									);
								}}
							>
								View Details
								<ExternalLink className="h-3 w-3 ml-1" />
							</Button>
						)}
					</div>
				</DialogHeader>
				<div className="space-y-4">
					{emailConnectionsResponse?.data &&
					emailConnectionsResponse.data.length > 0 ? (
						<div className="grid grid-cols-1 gap-2">
							<label htmlFor="email-connection" className="text-sm font-medium">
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
							className={`min-h-[150px] ${emailError ? "border-red-500" : ""}`}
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
						onClick={handleClose}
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
	);
}
