"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search, MessageSquare, Facebook, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface FacebookConversation {
	id: string;
	pageId: string;
	pageName: string;
	participants: Array<{
		id: string;
		name: string;
		email?: string;
	}>;
	updatedTime: string;
	messageCount: number;
	unreadCount: number;
	snippet: string;
}

interface FacebookSidebarProps {
	conversations: FacebookConversation[];
	pages: any[];
	activeConversationId?: string | null;
	isLoading?: boolean;
	isSingleConversationView?: boolean;
	onSelectConversation?: (conversation: FacebookConversation) => void;
	onRefreshConversations?: () => void;
}

export function FacebookSidebar({
	conversations,
	pages,
	activeConversationId = null,
	isLoading = false,
	isSingleConversationView = false,
	onSelectConversation,
	onRefreshConversations,
}: FacebookSidebarProps) {
	const router = useRouter();
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedPageId, setSelectedPageId] = useState<string | null>(null);

	// Filter conversations based on search and selected page
	const filteredConversations = conversations
		.filter((conv) => !selectedPageId || conv.pageId === selectedPageId)
		.filter((conv) => {
			if (!searchQuery) return true;
			const lowerQuery = searchQuery.toLowerCase();
			return (
				conv.participants[0]?.name?.toLowerCase().includes(lowerQuery) ||
				conv.snippet?.toLowerCase().includes(lowerQuery) ||
				conv.pageName.toLowerCase().includes(lowerQuery)
			);
		});

	// Navigate to the conversation detail page
	const handleSelectConversation = (conversation: FacebookConversation) => {
		if (onSelectConversation) {
			onSelectConversation(conversation);
		} else {
			router.push(
				`/conversations/facebook/${conversation.id}?pageId=${conversation.pageId}`
			);
		}
	};

	const handleBackToConversations = () => {
		router.push("/conversations");
	};

	// For single conversation view
	if (isSingleConversationView) {
		const activeConversation = conversations.find(
			(conv) => conv.id === activeConversationId
		);

		if (!activeConversation) {
			return (
				<Card className="flex h-full w-full flex-col">
					<div className="border-b p-4">
						<div className="relative">
							<Search className="h-4 w-4 absolute top-4 left-2 text-muted-foreground" />
							<Input
								placeholder="Search conversations..."
								className="pl-8"
								disabled
							/>
						</div>
						<div className="mt-3">
							<Button
								variant="outline"
								className="w-full flex items-center justify-center"
								onClick={handleBackToConversations}
							>
								<ArrowLeft className="h-4 w-4 mr-2" />
								<span>Back to Conversations</span>
							</Button>
						</div>
					</div>
					<div className="flex-1 overflow-y-auto p-4">
						<div className="flex flex-col items-center justify-center h-full py-12">
							<MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
							<h3 className="text-lg font-medium mb-1">
								Conversation Not Found
							</h3>
							<p className="text-sm text-muted-foreground text-center max-w-xs">
								The selected conversation could not be found
							</p>
						</div>
					</div>
				</Card>
			);
		}
	}

	// Standard view for the conversations list
	return (
		<Card className="flex h-full w-full flex-col">
			<div className="border-b p-4">
				<div className="relative mb-3">
					<Search className="h-4 w-4 absolute top-3 left-2 text-muted-foreground" />
					<Input
						placeholder="Search Facebook conversations..."
						className="pl-8"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>

				{pages.length > 1 && (
					<Select
						value={selectedPageId || "all"}
						onValueChange={(value) =>
							setSelectedPageId(value === "all" ? null : value)
						}
					>
						<SelectTrigger className="mb-3">
							<SelectValue placeholder="All Facebook Pages" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Facebook Pages</SelectItem>
							{pages.map((page) => (
								<SelectItem key={page.pageId} value={page.pageId}>
									{page.pageName}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				)}

				<Button
					variant="outline"
					className="w-full flex items-center justify-center"
					onClick={onRefreshConversations}
				>
					<Facebook className="h-4 w-4 mr-2 text-blue-600" />
					<span>Refresh Conversations</span>
				</Button>
			</div>

			<div className="flex-1 overflow-y-auto p-4">
				<div className="space-y-2">
					{filteredConversations.length > 0 ? (
						filteredConversations.map((conv) => {
							const participantName =
								conv.participants[0]?.name || "Facebook User";
							const initials = participantName.substring(0, 2).toUpperCase();
							const isActive = conv.id === activeConversationId;

							return (
								<div
									key={conv.id}
									onClick={() => handleSelectConversation(conv)}
									className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 transition-colors ${
										isActive ? "bg-primary/10" : "hover:bg-muted"
									}`}
								>
									<Avatar>
										<AvatarFallback>{initials}</AvatarFallback>
									</Avatar>
									<div className="flex-1 overflow-hidden">
										<div className="flex items-center justify-between">
											<p className="font-medium">{participantName}</p>
											{conv.unreadCount > 0 && (
												<Badge className="bg-blue-600 text-xs">
													{conv.unreadCount}
												</Badge>
											)}
										</div>
										<div className="flex items-center text-xs text-muted-foreground gap-1">
											<Facebook className="h-3 w-3 text-blue-600" />
											<span className="truncate">{conv.pageName}</span>
											<span className="mx-1">•</span>
											<span className="text-xs whitespace-nowrap">
												{format(new Date(conv.updatedTime), "MMM d, h:mm a")}
											</span>
										</div>
										<p className="truncate text-sm text-muted-foreground mt-1">
											{conv.snippet || "No message content"}
										</p>
									</div>
								</div>
							);
						})
					) : (
						<div className="flex flex-col items-center justify-center h-full py-12">
							<MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
							<h3 className="text-lg font-medium mb-1">
								No Conversations Found
							</h3>
							<p className="text-sm text-muted-foreground text-center max-w-xs">
								{searchQuery
									? "No matches for your search"
									: "No Facebook conversations available"}
							</p>
						</div>
					)}
				</div>
			</div>
		</Card>
	);
}
