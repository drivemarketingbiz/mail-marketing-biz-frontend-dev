"use client";

import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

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
	return (
		<Card className="flex h-full w-full flex-col">
			<div className="border-b p-4">
				<div className="relative">
					<Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
					<Input placeholder="Search conversations..." className="pl-8" />
				</div>
			</div>
			<div className="flex-1 overflow-y-auto p-4">
				<div className="space-y-2">
					{conversations.map((conv) => (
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
					))}
				</div>
			</div>
		</Card>
	);
}
