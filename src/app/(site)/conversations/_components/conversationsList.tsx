"use client";

import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState, useMemo } from "react";
import { Conversation } from "../types";

interface ConversationsListProps {
	conversations: Conversation[];
	onSelectConversation: (id: string) => void;
	activeConversationId: string | null;
}

export function ConversationsList({
	conversations,
	onSelectConversation,
	activeConversationId,
}: ConversationsListProps) {
	const [searchQuery, setSearchQuery] = useState("");

	const filteredConversations = useMemo(() => {
		return conversations.filter((conv) => {
			const searchTerms = [
				conv.formSubmission.data.fields["Full Name"].value,
				conv.phoneNumber,
				conv.formSubmission.data.fields["Email Address"].value,
			]
				.filter(Boolean)
				.map((term) => term.toString().toLowerCase());

			return searchTerms.some((term) =>
				term.includes(searchQuery.toLowerCase())
			);
		});
	}, [conversations, searchQuery]);

	return (
		<Card className="flex h-full w-full flex-col">
			<div className="border-b p-4">
				<div className="relative">
					<Search className="h-4 w-4 absolute top-4 left-2 text-muted-foreground" />
					<Input
						placeholder="Search conversations..."
						className="pl-8"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>
			</div>
			<div className="flex-1 overflow-y-auto p-4">
				<div className="space-y-2">
					{filteredConversations.length > 0 ? (
						filteredConversations.map((conv) => (
							<div
								key={conv.id}
								onClick={() => onSelectConversation(conv.id)}
								className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 transition-colors ${
									activeConversationId === conv.id
										? "bg-primary/10"
										: "hover:bg-muted"
								}`}
							>
								<Avatar>
									<AvatarFallback>
										{(
											conv.formSubmission.data.fields["Full Name"]
												.value as string
										)
											?.toLocaleString()
											.slice(0, 2)}
									</AvatarFallback>
								</Avatar>
								<div className="flex-1 overflow-hidden">
									<p className="font-medium">
										{(conv.formSubmission.data.fields["Full Name"]
											.value as string) || conv.phoneNumber}
									</p>
									<p className="truncate text-sm text-muted-foreground">
										{conv.isActive ? "Active" : "Inactive"} - {conv.phoneNumber}
									</p>
								</div>
							</div>
						))
					) : (
						<div className="flex h-32 items-center justify-center text-muted-foreground">
							No conversations found
						</div>
					)}
				</div>
			</div>
		</Card>
	);
}
