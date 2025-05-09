"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Mail, MessageSquare, Search } from "lucide-react";
import { format } from "date-fns";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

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

export default function EmailConversationsPage() {
	const router = useRouter();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState<"active" | "archived">("active");

	// Get all active conversations
	const {
		data: activeConversationsData,
		isFetching: isFetchingActive,
		error: activeError,
	} = useApiQuery<Response<EmailConversation[]>>(
		["emailConversations", "active"],
		"/email-conversations?active=true"
	);

	// Get archived conversations
	const {
		data: archivedConversationsData,
		isFetching: isFetchingArchived,
		error: archivedError,
	} = useApiQuery<Response<EmailConversation[]>>(
		["emailConversations", "archived"],
		"/email-conversations?active=false"
	);

	const activeConversations = activeConversationsData?.data || [];
	const archivedConversations = archivedConversationsData?.data || [];

	const filteredActiveConversations = searchTerm
		? activeConversations.filter(
				(conversation) =>
					conversation.subject
						?.toLowerCase()
						.includes(searchTerm.toLowerCase()) ||
					conversation.lastMessagePreview
						?.toLowerCase()
						.includes(searchTerm.toLowerCase()) ||
					conversation.emailAddress
						?.toLowerCase()
						.includes(searchTerm.toLowerCase()) ||
					conversation.contact?.name
						?.toLowerCase()
						.includes(searchTerm.toLowerCase())
		  )
		: activeConversations;

	const filteredArchivedConversations = searchTerm
		? archivedConversations.filter(
				(conversation) =>
					conversation.subject
						?.toLowerCase()
						.includes(searchTerm.toLowerCase()) ||
					conversation.lastMessagePreview
						?.toLowerCase()
						.includes(searchTerm.toLowerCase()) ||
					conversation.emailAddress
						?.toLowerCase()
						.includes(searchTerm.toLowerCase()) ||
					conversation.contact?.name
						?.toLowerCase()
						.includes(searchTerm.toLowerCase())
		  )
		: archivedConversations;

	const handleConversationClick = (conversationId: string) => {
		router.push(`/conversations/emails/${conversationId}`);
	};

	const getInitials = (name: string | undefined, email: string): string => {
		if (name) {
			return name.substring(0, 2).toUpperCase();
		}
		return email.substring(0, 2).toUpperCase();
	};

	if (
		(isFetchingActive || isFetchingArchived) &&
		!activeConversationsData &&
		!archivedConversationsData
	) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Email Conversations" />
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

	const renderConversationList = (conversations: EmailConversation[]) => {
		if (conversations.length === 0) {
			return (
				<div className="flex flex-col items-center justify-center h-[calc(100vh-20rem)] text-center">
					<Mail className="h-12 w-12 text-muted-foreground mb-3 opacity-20" />
					<h3 className="text-lg font-medium">No Email Conversations</h3>
					<p className="text-sm text-muted-foreground max-w-md">
						When someone replies to your email campaigns, conversations will
						appear here.
					</p>
				</div>
			);
		}

		return (
			<div className="space-y-2">
				{conversations.map((conversation) => {
					const displayName =
						conversation.contact?.name || conversation.emailAddress;
					const initials = getInitials(
						conversation.contact?.name,
						conversation.emailAddress
					);

					return (
						<div
							key={conversation.id}
							className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 transition-colors hover:bg-muted`}
							onClick={() => handleConversationClick(conversation.id)}
						>
							<Avatar>
								<AvatarFallback>{initials}</AvatarFallback>
							</Avatar>
							<div className="flex-1 overflow-hidden">
								<div className="flex items-center justify-between">
									<p className="font-medium line-clamp-1">
										{conversation.subject || "No Subject"}
									</p>
									<span className="text-xs text-muted-foreground whitespace-nowrap">
										{format(new Date(conversation.updatedAt), "MMM d, h:mm a")}
									</span>
								</div>
								<div className="flex items-center gap-2 mt-1">
									<div className="flex items-center text-xs text-muted-foreground gap-1">
										<Mail className="h-3 w-3 text-blue-500" />
										<span className="truncate">{displayName}</span>
									</div>
									{conversation.contact?.status && (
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
								<p className="text-sm text-muted-foreground line-clamp-1 mt-1">
									{conversation.lastMessagePreview || "No preview available"}
								</p>
							</div>
						</div>
					);
				})}
			</div>
		);
	};

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<div className="w-full flex items-center justify-between">
				<PageHeader backButton title="Email Conversations" />
				<WebSocketStatus />
			</div>

			<div className="grid h-[calc(100vh-9rem)] grid-cols-12 gap-4 w-full">
				<div className="col-span-3 overflow-y-auto">
					<Card className="flex h-full w-full flex-col">
						<div className="border-b p-4">
							<div className="relative mb-3">
								<Search className="h-4 w-4 absolute top-3 left-2 text-muted-foreground" />
								<Input
									placeholder="Search email conversations..."
									className="pl-8"
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
								/>
							</div>

							<Tabs
								defaultValue="active"
								value={activeTab}
								onValueChange={(value) =>
									setActiveTab(value as "active" | "archived")
								}
								className="w-full"
							>
								<TabsList className="grid w-full grid-cols-2">
									<TabsTrigger value="active">
										Active ({filteredActiveConversations.length})
									</TabsTrigger>
									<TabsTrigger value="archived">
										Archived ({filteredArchivedConversations.length})
									</TabsTrigger>
								</TabsList>
							</Tabs>
						</div>

						<div className="flex-1 overflow-y-auto p-4">
							{activeTab === "active" ? (
								activeError ? (
									<Alert variant="destructive">
										<AlertCircle className="h-4 w-4" />
										<AlertTitle>Error</AlertTitle>
										<AlertDescription>
											{activeError.message || "Failed to load conversations"}
										</AlertDescription>
									</Alert>
								) : (
									renderConversationList(filteredActiveConversations)
								)
							) : archivedError ? (
								<Alert variant="destructive">
									<AlertCircle className="h-4 w-4" />
									<AlertTitle>Error</AlertTitle>
									<AlertDescription>
										{archivedError.message || "Failed to load conversations"}
									</AlertDescription>
								</Alert>
							) : (
								renderConversationList(filteredArchivedConversations)
							)}
						</div>
					</Card>
				</div>

				<div className="col-span-9 overflow-y-auto">
					<Card className="h-full flex flex-col items-center justify-center p-8">
						<div className="max-w-md text-center space-y-4">
							<MessageSquare className="h-12 w-12 text-muted-foreground mx-auto" />
							<h2 className="text-2xl font-semibold tracking-tight">
								No Conversation Selected
							</h2>
							<p className="text-muted-foreground">
								Select an email conversation from the list to view and respond
								to messages.
							</p>
						</div>
					</Card>
				</div>
			</div>
		</div>
	);
}
