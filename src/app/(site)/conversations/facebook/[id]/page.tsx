"use client";

import { useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Facebook, MessageSquare, Send } from "lucide-react";
import { format } from "date-fns";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FacebookSidebar } from "../../_components/facebookSidebar";

interface FacebookMessage {
	id: string;
	message: string;
	createdTime: string;
	sender: {
		id: string;
		name: string;
		email?: string;
	};
	recipient: {
		id: string;
		name: string;
		email?: string;
	} | null;
	attachments?: Array<{
		id: string;
		name: string;
		type: string;
		url?: string;
	}>;
}

interface FacebookMessagesResponse {
	messages: FacebookMessage[];
	paging: {
		previous?: string;
		next?: string;
	};
	pageId: string;
	conversationId: string;
}

export default function FacebookConversationPage() {
	const params = useParams();
	const searchParams = useSearchParams();
	const router = useRouter();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [message, setMessage] = useState("");
	const [isLoadingMore, setIsLoadingMore] = useState(false);

	const conversationId = params.id as string;
	const pageId = searchParams.get("pageId");

	if (!pageId) {
		router.push("/conversations");
		return null;
	}

	// Get page details
	const {
		data: pagesData,
		isFetching: isFetchingPages,
		error: pagesError,
	} = useApiQuery<Response<any[]>>(
		["facebookPages"],
		"/social-media/facebook/pages"
	);

	// Get conversation messages
	const {
		data: messagesData,
		isFetching: isFetchingMessages,
		error: messagesError,
		refetch: refetchMessages,
	} = useApiQuery<Response<FacebookMessagesResponse>>(
		["facebookMessages", conversationId, pageId],
		`/social-media/facebook/conversations/${conversationId}/messages?pageId=${pageId}`
	);

	// Fetch all Facebook conversations
	const { data: conversationsData, isFetching: isFetchingConversations } =
		useApiQuery<Response<any>>(
			["facebookConversations"],
			"/social-media/facebook/conversations"
		);

	// Send message mutation
	const { mutate: sendMessageMutation, isPending: isSendingMessage } =
		useApiMutation<
			Response<any>,
			{ message: string },
			{ conversationId: string; pageId: string }
		>(
			(params) =>
				`/social-media/facebook/conversations/${params.conversationId}/messages?pageId=${params.pageId}`,
			"POST",
			{
				onSuccess: () => {
					setMessage("");
					toast({
						title: "Message sent",
						description: "Your message has been sent successfully.",
					});
					refetchMessages();
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const handleSendMessage = () => {
		if (!message.trim()) return;

		sendMessageMutation({
			params: { conversationId, pageId: pageId as string },
			body: { message: message.trim() },
		});
	};

	const loadMoreMessages = async (url: string) => {
		setIsLoadingMore(true);
		try {
			await refetchMessages();
		} catch (error) {
			showErrorToast({ message: "Failed to load more messages" });
		} finally {
			setIsLoadingMore(false);
		}
	};

	// Find the current page info
	const currentPage = pagesData?.data?.find((page) => page.pageId === pageId);
	const messages = messagesData?.data?.messages || [];
	const hasPreviousMessages = !!messagesData?.data?.paging?.previous;
	const hasNextMessages = !!messagesData?.data?.paging?.next;
	const conversations = conversationsData?.data?.conversations || [];

	if (
		isFetchingPages ||
		(isFetchingMessages && !isLoadingMore) ||
		isFetchingConversations
	) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Facebook Conversation" />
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

	if (pagesError || messagesError) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Facebook Conversation" />
					<WebSocketStatus />
				</div>
				<div className="flex h-[calc(100vh-12rem)] items-center justify-center w-full">
					<Alert variant="destructive" className="max-w-md">
						<AlertCircle className="h-4 w-4" />
						<AlertTitle>Error</AlertTitle>
						<AlertDescription>
							{pagesError?.message ||
								messagesError?.message ||
								"Failed to load conversation"}
						</AlertDescription>
					</Alert>
				</div>
			</div>
		);
	}

	const getMessageSenderName = (message: FacebookMessage): string => {
		if (message.sender.id === pageId) {
			return currentPage?.pageName || "Your Page";
		}
		return message.sender.name || "Facebook User";
	};

	const isOutbound = (message: FacebookMessage): boolean => {
		return message.sender.id === pageId;
	};

	// Get the recipient name for the header
	const recipientName =
		messages.length > 0 && messages[0].sender.id !== pageId
			? messages[0].sender.name
			: messages.length > 0 && messages[0].recipient
			? messages[0].recipient.name
			: "Facebook User";

	const initials = recipientName.substring(0, 2).toUpperCase();

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<div className="w-full flex items-center justify-between">
				<PageHeader backButton title="Facebook Conversation" />
				<WebSocketStatus />
			</div>

			<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
				<div className="col-span-3 overflow-y-auto">
					<FacebookSidebar
						conversations={conversations}
						pages={pagesData?.data || []}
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
										<Facebook className="h-3 w-3 mr-1 text-blue-600" />
										<span>{currentPage?.pageName || "Facebook Page"}</span>
									</div>
								</div>
							</div>

							<Badge variant="outline" className="flex items-center gap-1">
								<Facebook className="h-3 w-3 text-blue-600" />
								Facebook
							</Badge>
						</div>

						{/* Messages */}
						<div className="flex-1 overflow-y-auto p-4 flex flex-col-reverse gap-4">
							{messages.length === 0 ? (
								<div className="flex items-center justify-center h-full">
									<div className="text-center space-y-4">
										<MessageSquare className="h-12 w-12 text-muted-foreground mx-auto" />
										<p className="text-muted-foreground">
											No messages in this conversation yet.
										</p>
									</div>
								</div>
							) : (
								<>
									{hasNextMessages && (
										<div className="flex justify-center my-2">
											<Button
												variant="outline"
												size="sm"
												onClick={() =>
													loadMoreMessages(messagesData.data.paging.next!)
												}
												disabled={isLoadingMore}
											>
												{isLoadingMore ? "Loading..." : "Load newer messages"}
											</Button>
										</div>
									)}

									{messages.map((msg) => (
										<div
											key={msg.id}
											className={`flex ${
												isOutbound(msg) ? "justify-end" : "justify-start"
											}`}
										>
											<div
												className={`flex ${
													isOutbound(msg) ? "flex-row-reverse" : "flex-row"
												} items-start gap-2 max-w-[80%]`}
											>
												<Avatar
													className={`${
														isOutbound(msg) ? "ml-2" : "mr-2"
													} h-8 w-8`}
												>
													<AvatarFallback>
														{getMessageSenderName(msg).substring(0, 2)}
													</AvatarFallback>
													{currentPage?.profilePictureUrl &&
														isOutbound(msg) && (
															<AvatarImage
																src={currentPage.profilePictureUrl}
															/>
														)}
												</Avatar>

												<div
													className={`flex flex-col ${
														isOutbound(msg) ? "items-end" : "items-start"
													}`}
												>
													<div
														className={`px-4 py-2 rounded-lg ${
															isOutbound(msg)
																? "bg-primary text-primary-foreground"
																: "bg-muted"
														}`}
													>
														{msg.message}
													</div>
													<span className="text-xs text-muted-foreground mt-1">
														{format(new Date(msg.createdTime), "MMM d, h:mm a")}
													</span>
												</div>
											</div>
										</div>
									))}

									{hasPreviousMessages && (
										<div className="flex justify-center my-2">
											<Button
												variant="outline"
												size="sm"
												onClick={() =>
													loadMoreMessages(messagesData.data.paging.previous!)
												}
												disabled={isLoadingMore}
											>
												{isLoadingMore ? "Loading..." : "Load older messages"}
											</Button>
										</div>
									)}
								</>
							)}
						</div>

						{/* Message input */}
						<div className="p-4 border-t">
							<div className="flex gap-2">
								<Textarea
									value={message}
									onChange={(e) => setMessage(e.target.value)}
									placeholder="Type your message..."
									className="min-h-[60px] resize-none"
									onKeyDown={(e) => {
										if (e.key === "Enter" && !e.shiftKey) {
											e.preventDefault();
											handleSendMessage();
										}
									}}
								/>
								<Button
									onClick={handleSendMessage}
									disabled={!message.trim() || isSendingMessage}
									className="self-end"
								>
									<Send className="h-4 w-4 mr-2" />
									Send
								</Button>
							</div>
						</div>
					</Card>
				</div>
			</div>
		</div>
	);
}
