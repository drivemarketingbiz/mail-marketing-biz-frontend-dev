"use client";

import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search, MessageSquare, ArchiveRestore, Loader2 } from "lucide-react";
import { useState, useMemo } from "react";
import { Conversation } from "../types";
import { extractNameFromFields, extractEmailFromFields } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useConversation } from "../providers/conversationProvider";
import { useRouter } from "next/navigation";

interface ArchivedConversationsListProps {
	conversations: Conversation[];
	onSelectConversation: (id: string) => void;
	activeConversationId: string | null;
	isUnarchiving?: boolean;
}

export function ArchivedConversationsList({
	conversations,
	onSelectConversation,
	activeConversationId,
	isUnarchiving = false,
}: ArchivedConversationsListProps) {
	const [searchQuery, setSearchQuery] = useState("");
	const { unarchiveConversation } = useConversation();
	const router = useRouter();

	const filteredConversations = useMemo(() => {
		return conversations.filter((conv) => {
			const fields = conv.formSubmission?.data?.fields;
			const name = extractNameFromFields(fields, conv.contactData);
			const email = extractEmailFromFields(fields, conv.contactData);

			const searchTerms = [name, conv.phoneNumber, email]
				.filter(Boolean)
				.map((term) => term?.toString().toLowerCase());

			return searchTerms.some((term) =>
				term.includes(searchQuery.toLowerCase())
			);
		});
	}, [conversations, searchQuery]);

	const handleUnarchive = async (
		e: React.MouseEvent,
		conversationId: string
	) => {
		e.stopPropagation();
		await unarchiveConversation(conversationId, () => {
			router.push("/conversations");
		});
	};

	return (
		<Card className="flex h-full w-full flex-col">
			<div className="border-b p-4">
				<div className="relative">
					<Search className="h-4 w-4 absolute top-4 left-2 text-muted-foreground" />
					<Input
						placeholder="Search archived conversations..."
						className="pl-8"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>
			</div>
			<div className="flex-1 overflow-y-auto p-4">
				<div className="space-y-2">
					{filteredConversations.length > 0 ? (
						filteredConversations.map((conv) => {
							const name = extractNameFromFields(
								conv.formSubmission?.data?.fields,
								conv.contactData
							);
							const initials =
								name
									.split(" ")
									.map((part) => part[0])
									.slice(0, 2)
									.join("")
									.toUpperCase() || "UN";

							const isCurrentlyUnarchiving =
								isUnarchiving && activeConversationId === conv.id;

							return (
								<div
									key={conv.id}
									className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 transition-colors ${
										activeConversationId === conv.id
											? "bg-primary/10"
											: "hover:bg-muted"
									}`}
								>
									<div
										className="flex-1 flex items-center"
										onClick={() => onSelectConversation(conv.id)}
									>
										<Avatar className="mr-3">
											<AvatarFallback>{initials}</AvatarFallback>
										</Avatar>
										<div className="flex-1 overflow-hidden">
											<p className="font-medium">{name || conv.phoneNumber}</p>
											<p className="truncate text-sm text-muted-foreground">
												Archived - {conv.phoneNumber}
											</p>
										</div>
									</div>
									<Button
										variant="ghost"
										size="sm"
										onClick={(e) => handleUnarchive(e, conv.id)}
										title="Unarchive conversation"
										disabled={isUnarchiving}
									>
										{isCurrentlyUnarchiving ? (
											<Loader2 className="h-4 w-4 animate-spin" />
										) : (
											<ArchiveRestore className="h-4 w-4" />
										)}
									</Button>
								</div>
							);
						})
					) : (
						<div className="flex flex-col items-center justify-center h-full py-12">
							<MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
							<h3 className="text-lg font-medium mb-1">
								No Archived Conversations Found
							</h3>
							<p className="text-sm text-muted-foreground text-center max-w-xs">
								{searchQuery
									? "No matches for your search"
									: "You don't have any archived conversations"}
							</p>
						</div>
					)}
				</div>
			</div>
		</Card>
	);
}
