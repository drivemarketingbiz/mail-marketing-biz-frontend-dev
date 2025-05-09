"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search, MessageSquare, Instagram, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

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

interface InstagramSidebarProps {
	conversations: InstagramConversation[];
	account: InstagramAccount | null;
	activeConversationId?: string | null;
	isLoading?: boolean;
	isSingleConversationView?: boolean;
	onSelectConversation?: (conversation: InstagramConversation) => void;
	onRefreshConversations?: () => void;
}

export function InstagramSidebar({
	conversations,
	account,
	activeConversationId = null,
	isLoading = false,
	isSingleConversationView = false,
	onSelectConversation,
	onRefreshConversations,
}: InstagramSidebarProps) {
	const router = useRouter();
	const [searchQuery, setSearchQuery] = useState("");

	// Filter conversations based on search
	const filteredConversations = conversations.filter((conv) => {
		if (!searchQuery) return true;

		// Since Instagram conversations have limited info in the list view,
		// we can only search by ID
		const lowerQuery = searchQuery.toLowerCase();
		return conv.id.toLowerCase().includes(lowerQuery);
	});

	// Navigate to the conversation detail page
	const handleSelectConversation = (conversation: InstagramConversation) => {
		if (onSelectConversation) {
			onSelectConversation(conversation);
		} else {
			router.push(`/conversations/instagram/${conversation.id}`);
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
						placeholder="Search Instagram conversations..."
						className="pl-8"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>

				<Button
					variant="outline"
					className="w-full flex items-center justify-center"
					onClick={onRefreshConversations}
				>
					<Instagram className="h-4 w-4 mr-2 text-pink-600" />
					<span>Refresh Conversations</span>
				</Button>
			</div>

			<div className="flex-1 overflow-y-auto p-4">
				<div className="space-y-2">
					{filteredConversations.length > 0 ? (
						filteredConversations.map((conv) => {
							const initials =
								account?.accountName.substring(0, 2).toUpperCase() || "IG";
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
											<p className="font-medium">Instagram Conversation</p>
										</div>
										<div className="flex items-center text-xs text-muted-foreground gap-1">
											<Instagram className="h-3 w-3 text-pink-600" />
											<span className="truncate">
												{account?.accountName || "Instagram"}
											</span>
											<span className="mx-1">•</span>
											<span className="text-xs whitespace-nowrap">
												{format(new Date(conv.updated_time), "MMM d, h:mm a")}
											</span>
										</div>
										<p className="truncate text-sm text-muted-foreground mt-1">
											Conversation ID: {conv.id.substring(0, 10)}...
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
									: "No Instagram conversations available"}
							</p>
						</div>
					)}
				</div>
			</div>
		</Card>
	);
}
