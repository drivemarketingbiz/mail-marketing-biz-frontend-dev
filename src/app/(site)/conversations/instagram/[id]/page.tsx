"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Instagram, MessageSquare, Send } from "lucide-react";
import { format } from "date-fns";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";
import { Card } from "@/components/ui/card";
import { InstagramSidebar } from "../../_components/instagramSidebar";

interface InstagramMessage {
	id: string;
	created_time: string;
	from: {
		username: string;
		id: string;
	};
	to: {
		data: Array<{
			username: string;
			id: string;
		}>;
	};
	message: string;
}

interface InstagramMessagesResponse {
	data: InstagramMessage[];
	conversation_id: string;
}

interface InstagramConversation {
	id: string;
	updated_time: string;
}

interface InstagramAccount {
	id: string;
	accountId: string;
	accountName: string;
	platform: string;
	isActive: boolean;
	profilePictureUrl: string;
	createdAt: string;
	updatedAt: string;
}

export default function InstagramConversationPage() {
	const params = useParams();
	const router = useRouter();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [message, setMessage] = useState("");

	const conversationId = params.id as string;

	// Get Instagram account
	const {
		data: accountData,
		isFetching: isFetchingAccount,
		error: accountError,
	} = useApiQuery<Response<InstagramAccount>>(
		["instagramAccount"],
		"/social-media/accounts/instagram"
	);

	// Get conversation messages
	const {
		data: messagesData,
		isFetching: isFetchingMessages,
		error: messagesError,
	} = useApiQuery<Response<InstagramMessagesResponse>>(
		["instagramMessages", conversationId],
		`/social-media/instagram/conversations/${conversationId}/messages`
	);

	// Fetch all Instagram conversations
	const { data: conversationsData, isFetching: isFetchingConversations } =
		useApiQuery<Response<{ data: InstagramConversation[] }>>(
			["instagramConversations"],
			"/social-media/instagram/conversations"
		);

	// Will support sending messages in future updates
	const handleSendMessage = () => {
		if (!message.trim()) return;
		// Currently the sending message API is not implemented
		toast({
			title: "Feature not available",
			description: "Sending Instagram messages is not available yet.",
		});
	};

	const account = accountData?.data;
	const messages = messagesData?.data?.data || [];
	// Sort messages by created_time in ascending order (oldest first)
	const sortedMessages = [...messages].sort(
		(a, b) =>
			new Date(a.created_time).getTime() - new Date(b.created_time).getTime()
	);
	const conversations = conversationsData?.data?.data || [];

	if (isFetchingAccount || isFetchingMessages || isFetchingConversations) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Instagram Conversation" />
					<WebSocketStatus />
				</div>
				<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
					<div className="col-span-3">
						<Skeleton className="h-full w-full" />
					</div>
					<div className="col-span-9">
						<Skeleton className="h-full w-full" />
					</div>
				</div>
			</div>
		);
	}

	if (accountError || messagesError) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Instagram Conversation" />
					<WebSocketStatus />
				</div>
				<div className="flex h-[calc(100vh-12rem)] items-center justify-center w-full">
					<Alert variant="destructive" className="max-w-md">
						<AlertCircle className="h-4 w-4" />
						<AlertTitle>Error</AlertTitle>
						<AlertDescription>
							{accountError?.message ||
								messagesError?.message ||
								"Failed to load conversation"}
						</AlertDescription>
					</Alert>
				</div>
			</div>
		);
	}

	// Helper functions
	const isOutbound = (message: InstagramMessage): boolean => {
		return message.from.username === account?.accountName;
	};

	const getSenderName = (message: InstagramMessage): string => {
		if (isOutbound(message)) {
			return account?.accountName || "You";
		}
		return message.from.username || "Instagram User";
	};

	// Get the recipient name for the header
	const recipientName =
		messages.length > 0 && !isOutbound(messages[0])
			? messages[0].from.username
			: messages.length > 0 && messages[0].to?.data?.length > 0
			? messages[0].to.data[0].username
			: "Instagram User";

	const initials = recipientName.substring(0, 2).toUpperCase();

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<div className="w-full flex items-center justify-between">
				<PageHeader backButton title="Instagram Conversation" />
				<WebSocketStatus />
			</div>

			<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
				<div className="col-span-3 overflow-y-auto">
					<InstagramSidebar
						conversations={conversations}
						account={account || null}
						activeConversationId={conversationId}
						isSingleConversationView={true}
						onRefreshConversations={() => {
							window.location.reload();
						}}
					/>
				</div>

				{/* Chat interface */}
				<div className="col-span-9 overflow-hidden">
					<Card className="flex flex-col h-full">
						{/* Chat header */}
						<div className="border-b p-3 flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<Avatar className="h-8 w-8">
									<AvatarFallback>{initials}</AvatarFallback>
								</Avatar>
								<div>
									<p className="font-medium">{recipientName}</p>
									<div className="flex items-center text-xs text-muted-foreground">
										<Instagram className="h-3 w-3 mr-1 text-pink-600" />
										<span>{account?.accountName || "Instagram"}</span>
									</div>
								</div>
							</div>
						</div>

						{/* Chat messages */}
						<div className="flex-1 overflow-y-auto p-4 space-y-4">
							{messages.length === 0 ? (
								<div className="flex flex-col items-center justify-center h-full">
									<MessageSquare className="h-12 w-12 text-muted-foreground mb-2" />
									<p className="text-center text-muted-foreground">
										No messages found in this conversation.
									</p>
								</div>
							) : (
								sortedMessages.map((msg) => {
									const outbound = isOutbound(msg);
									const senderName = getSenderName(msg);

									return (
										<div
											key={msg.id}
											className={`flex ${
												outbound ? "justify-end" : "justify-start"
											}`}
										>
											{!outbound && (
												<Avatar className="h-8 w-8 mr-2 flex-shrink-0">
													<AvatarFallback>
														{senderName.substring(0, 2).toUpperCase()}
													</AvatarFallback>
												</Avatar>
											)}
											<div className="max-w-[70%]">
												<div
													className={`text-xs font-medium mb-1 ${
														outbound ? "text-right" : "text-left"
													}`}
												>
													{outbound ? account?.accountName : msg.from.username}
												</div>
												<div
													className={`rounded-lg px-4 py-2 ${
														outbound
															? "bg-primary text-primary-foreground rounded-tr-none"
															: "bg-muted rounded-tl-none"
													}`}
												>
													<p className="whitespace-pre-wrap break-words">
														{msg.message}
													</p>
												</div>
												<div
													className={`text-xs text-muted-foreground mt-1 ${
														outbound ? "text-right" : "text-left"
													}`}
												>
													{format(
														new Date(msg.created_time),
														"MMM d, yyyy 'at' h:mm a"
													)}
												</div>
											</div>
										</div>
									);
								})
							)}
						</div>

						{/* Message input */}
						<div className="border-t p-4">
							<div className="flex space-x-2">
								<Textarea
									placeholder="This feature is not yet available..."
									value={message}
									onChange={(e) => setMessage(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === "Enter" && !e.shiftKey) {
											e.preventDefault();
											handleSendMessage();
										}
									}}
									className="min-h-[60px]"
									disabled
								/>
								<Button
									onClick={handleSendMessage}
									size="icon"
									className="h-[60px] w-[60px]"
									disabled
								>
									<Send className="h-5 w-5" />
								</Button>
							</div>
							<p className="text-xs text-muted-foreground mt-2">
								Note: Sending messages via the Instagram API is not supported in
								this version.
							</p>
						</div>
					</Card>
				</div>
			</div>
		</div>
	);
}
