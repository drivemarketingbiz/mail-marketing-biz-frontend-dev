"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Mail, Send } from "lucide-react";
import { format } from "date-fns";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface EmailMessage {
	id: string;
	content: string;
	subject: string;
	direction: "inbound" | "outbound";
	senderIdentifier: string;
	fromCampaign: boolean;
	messageId: string;
	sentAt: string;
	attachments?: string[];
}

interface EmailConversation {
	id: string;
	emailAddress: string;
	isActive: boolean;
	subject: string;
	lastMessagePreview: string;
	contact?: {
		id: string;
		name: string;
		email: string;
		status?: {
			name: string;
			color: string;
		};
	};
	createdAt: string;
	updatedAt: string;
}

export default function EmailConversationPage() {
	const params = useParams();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [reply, setReply] = useState("");

	const conversationId = params.id as string;

	// Get conversation details
	const {
		data: conversationData,
		isFetching: isFetchingConversation,
		error: conversationError,
	} = useApiQuery<Response<EmailConversation>>(
		["emailConversation", conversationId],
		`/email-conversations/${conversationId}`
	);

	// Get conversation messages
	const {
		data: messagesData,
		isFetching: isFetchingMessages,
		error: messagesError,
		refetch: refetchMessages,
	} = useApiQuery<Response<EmailMessage[]>>(
		["emailMessages", conversationId],
		`/email-conversations/${conversationId}/messages`
	);

	// Send reply mutation
	const { mutate: sendReplyMutation, isPending: isSendingReply } =
		useApiMutation<
			Response<any>,
			{ subject: string; message: string },
			{ id: string }
		>((params) => `/contacts/${params.id}/send-email`, "POST", {
			onSuccess: () => {
				setReply("");
				toast({
					title: "Reply sent",
					description: "Your reply has been sent successfully.",
				});
				refetchMessages();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const handleSendReply = () => {
		if (!reply.trim() || !conversationData?.data.contact) return;

		const contactId = conversationData.data.contact.id;
		sendReplyMutation({
			params: { id: contactId },
			body: {
				subject: `Re: ${conversationData.data.subject}`,
				message: reply.trim(),
			},
		});
	};

	const conversation = conversationData?.data;
	const messages = messagesData?.data || [];

	if (isFetchingConversation || isFetchingMessages) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Email Conversation" />
					<WebSocketStatus />
				</div>
				<div className="flex h-[calc(100vh-12rem)] items-center justify-center w-full">
					<Skeleton className="h-full w-full" />
				</div>
			</div>
		);
	}

	if (conversationError || messagesError) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Email Conversation" />
					<WebSocketStatus />
				</div>
				<div className="flex h-[calc(100vh-12rem)] items-center justify-center w-full">
					<Alert variant="destructive" className="max-w-md">
						<AlertCircle className="h-4 w-4" />
						<AlertTitle>Error</AlertTitle>
						<AlertDescription>
							{conversationError?.message ||
								messagesError?.message ||
								"Failed to load conversation"}
						</AlertDescription>
					</Alert>
				</div>
			</div>
		);
	}

	const contactInfo = conversation?.contact?.name
		? `With ${conversation.contact.name} (${conversation.emailAddress})`
		: conversation?.emailAddress;

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<div className="w-full flex items-center justify-between">
				<div>
					<PageHeader
						backButton
						title={conversation?.subject || "Email Conversation"}
					/>
					{contactInfo && (
						<p className="text-sm text-muted-foreground -mt-1">{contactInfo}</p>
					)}
				</div>
				<WebSocketStatus />
			</div>

			<div className="flex flex-col rounded-lg border bg-card w-full overflow-hidden h-[calc(100vh-12rem)]">
				<div className="flex flex-col items-start gap-2 p-4 border-b">
					<div className="flex items-center gap-2">
						<Mail className="h-4 w-4 text-muted-foreground" />
						<span className="text-sm font-medium">
							{conversation?.subject || "No Subject"}
						</span>
					</div>
					{conversation?.contact && (
						<div className="flex items-center gap-2">
							<span className="text-sm text-muted-foreground">
								{conversation.contact.name} ({conversation.emailAddress})
							</span>
							{conversation.contact.status && (
								<Badge
									className="text-xs font-normal"
									style={{
										backgroundColor: `${conversation.contact.status.color}20`,
										color: conversation.contact.status.color,
										border: `1px solid ${conversation.contact.status.color}`,
									}}
								>
									{conversation.contact.status.name}
								</Badge>
							)}
						</div>
					)}
				</div>

				<div className="flex-1 overflow-y-auto p-4 space-y-4">
					{messages.map((message) => (
						<div
							key={message.id}
							className={`flex gap-2 ${
								message.direction === "outbound"
									? "justify-end"
									: "justify-start"
							}`}
						>
							<div
								className={`flex gap-2 max-w-[80%] ${
									message.direction === "outbound" ? "flex-row-reverse" : ""
								}`}
							>
								<Avatar className="h-8 w-8">
									{message.direction === "outbound" ? (
										<AvatarFallback className="bg-primary/20 text-primary">
											You
										</AvatarFallback>
									) : (
										<AvatarFallback className="bg-secondary/20 text-secondary">
											{(
												conversation?.contact?.name ||
												conversation?.emailAddress ||
												""
											)
												.charAt(0)
												.toUpperCase()}
										</AvatarFallback>
									)}
								</Avatar>
								<div
									className={`flex flex-col ${
										message.direction === "outbound"
											? "items-end"
											: "items-start"
									}`}
								>
									<Card
										className={`p-3 whitespace-pre-wrap ${
											message.direction === "outbound"
												? "bg-primary text-primary-foreground"
												: "bg-secondary/20"
										}`}
									>
										{message.content}
										{message.attachments && message.attachments.length > 0 && (
											<div className="mt-2 pt-2 border-t border-t-primary-foreground/20">
												<p className="font-medium text-xs">Attachments:</p>
												<ul className="list-disc list-inside text-xs">
													{message.attachments.map((att, index) => (
														<li key={index}>{att}</li>
													))}
												</ul>
											</div>
										)}
									</Card>
									<div
										className={`text-xs text-muted-foreground mt-1 ${
											message.direction === "outbound" ? "text-right" : ""
										}`}
									>
										{format(new Date(message.sentAt), "MMM d, yyyy h:mm a")}
										{message.fromCampaign && " (Campaign)"}
									</div>
								</div>
							</div>
						</div>
					))}
				</div>

				<div className="p-4 border-t">
					<div className="flex flex-col gap-2">
						<Textarea
							value={reply}
							onChange={(e) => setReply(e.target.value)}
							placeholder="Type your reply..."
							className="min-h-[100px]"
							disabled={!conversation?.contact}
						/>
						<div className="flex justify-end">
							<Button
								onClick={handleSendReply}
								disabled={
									!reply.trim() || isSendingReply || !conversation?.contact
								}
								className="flex items-center gap-1"
							>
								<Send className="h-4 w-4" />
								{isSendingReply ? "Sending..." : "Send Reply"}
							</Button>
						</div>
						{!conversation?.contact && (
							<Alert variant="destructive" className="mt-2">
								<AlertTitle>Reply Unavailable</AlertTitle>
								<AlertDescription>
									This conversation is not linked to a contact, so you cannot
									reply directly. Please find the contact in your contacts list
									to send a new email.
								</AlertDescription>
							</Alert>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
