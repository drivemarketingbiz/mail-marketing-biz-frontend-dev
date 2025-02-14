"use client";

import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState, useMemo } from "react";

interface Conversation {
	id: number;
	name: string;
	lastMessage: string;
	avatar: string;
	isActive?: boolean;
}

interface ConversationsListProps {
	conversations: Conversation[];
	onSelectConversation: (id: number) => void;
	activeConversationId?: number;
}

export function ConversationsList({
	conversations,
	onSelectConversation,
	activeConversationId,
}: ConversationsListProps) {
	const [searchQuery, setSearchQuery] = useState("");

	const filteredConversations = useMemo(() => {
		return conversations.filter(
			(conv) =>
				conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
		);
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
									<AvatarImage src={conv.avatar} />
									<AvatarFallback>
										{conv.name.slice(0, 2).toUpperCase()}
									</AvatarFallback>
								</Avatar>
								<div className="flex-1 overflow-hidden">
									<p className="font-medium">{conv.name}</p>
									<p className="truncate text-sm text-muted-foreground">
										{conv.lastMessage}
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
