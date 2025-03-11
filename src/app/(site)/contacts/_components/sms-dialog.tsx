"use client";

import { useState } from "react";
import { useApiMutation } from "@/hooks/useApi";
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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";

interface SmsDialogProps {
	isOpen: boolean;
	onClose: () => void;
	contact: Contact | null;
}

export default function SmsDialog({
	isOpen,
	onClose,
	contact,
}: SmsDialogProps) {
	const [smsMessage, setSmsMessage] = useState("");
	const [smsError, setSmsError] = useState<string | null>(null);
	const { toast } = useToast();
	const router = useRouter();

	const { mutate: sendSms, isPending: isSendingSms } = useApiMutation<
		{
			success: boolean;
			message: string;
			details?: {
				contactName: string;
				phoneNumber: string;
				messageLength: number;
				conversationId?: string;
			};
		},
		{ message: string },
		{ id: string }
	>((params) => `/contacts/${params.id}/send-sms`, "POST", {
		onSuccess: (data) => {
			if (data.details) {
				const { details } = data;
				const segments = Math.ceil(details.messageLength / 160);
				const segmentText = segments > 1 ? `(${segments} segments)` : "";

				toast({
					title: "SMS Sent Successfully! 📱",
					description: (
						<div className="mt-2 space-y-2">
							<p>
								Your message has been sent to{" "}
								<span className="font-medium">{details.contactName}</span>.
							</p>
							<div className="text-xs text-muted-foreground">
								<p>Recipient: {details.phoneNumber}</p>
								<p>
									Message length: {details.messageLength} characters{" "}
									{segmentText}
								</p>
							</div>
						</div>
					),
					action:
						segments > 1 ? (
							<ToastAction altText="Info" className="text-blue-600">
								{segments} SMS segments
							</ToastAction>
						) : undefined,
				});

				// If we have a conversation ID, redirect to the conversation
				if (details.conversationId) {
					toast({
						title: "SMS Sent Successfully! 📱",
						description: (
							<div className="mt-2 space-y-2">
								<p>
									Your message has been sent to{" "}
									<span className="font-medium">{details.contactName}</span>.
								</p>
								<p className="text-sm">
									Redirecting you to the conversation...
								</p>
							</div>
						),
						action: (
							<ToastAction
								altText="View"
								className="text-blue-600"
								onClick={() =>
									router.push(`/conversations/${details.conversationId}`)
								}
							>
								View Conversation
							</ToastAction>
						),
					});

					// Short delay before redirecting to allow the toast to be seen
					setTimeout(() => {
						handleClose();
						router.push(`/conversations/${details.conversationId}`);
					}, 1500);
					return;
				}
			} else {
				toast({
					title: "SMS Sent Successfully! 📱",
					description: data.message || "Your message has been sent.",
				});
			}

			handleClose();
		},
		onError: (error) => {
			const errorMessage =
				error.response?.data?.meta?.errors?.[0] || error.message;
			setSmsError(errorMessage);
			console.error("SMS sending error:", error);
		},
	});

	const handleSendSms = () => {
		if (!contact) return;

		sendSms({
			params: { id: contact.id },
			body: { message: smsMessage },
		});
	};

	const handleClose = () => {
		setSmsMessage("");
		setSmsError(null);
		onClose();
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="max-w-md">
				<DialogHeader>
					<div className="flex items-center gap-2 mb-1">
						<DialogTitle>Send SMS to {contact?.name}</DialogTitle>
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
							Send a text message to {contact?.phoneNumber || "this contact"}.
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
					{!contact?.phoneNumber && (
						<div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 text-yellow-800 text-sm">
							<p className="font-medium">No phone number available</p>
							<p>This contact doesn't have a phone number.</p>
						</div>
					)}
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
							disabled={!contact?.phoneNumber}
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
						onClick={handleClose}
						className="sm:w-auto w-full"
					>
						Cancel
					</Button>
					<Button
						onClick={handleSendSms}
						disabled={
							!smsMessage.trim() || isSendingSms || !contact?.phoneNumber
						}
						className="sm:w-auto w-full"
					>
						{isSendingSms ? "Sending..." : "Send SMS"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
