"use client";

import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search, MessageSquare, Archive } from "lucide-react";
import { useState, useMemo } from "react";
import { Conversation } from "../types";
import { extractNameFromFields, extractEmailFromFields } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUserPlan } from "@/hooks/useUserPlan";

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
	const { isFreePlan } = useUserPlan();

	const filteredConversations = useMemo(() => {
		return conversations.filter((conv) => {
			const fields = conv.formSubmission?.data?.fields;
			const name = extractNameFromFields(fields, conv.contact);
			const email = extractEmailFromFields(fields, conv.contact);

			const searchTerms = [name, conv.phoneNumber, email]
				.filter(Boolean)
				.map((term) => term?.toString().toLowerCase());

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
				{!isFreePlan && (
					<div className="mt-3">
						<Link href="/conversations/archived" className="w-full">
							<Button
								variant="outline"
								className="w-full flex items-center justify-center"
							>
								<Archive className="h-4 w-4 mr-2" />
								<span>View Archived</span>
							</Button>
						</Link>
					</div>
				)}
			</div>
			<div className="flex-1 overflow-y-auto p-4">
				<div className="space-y-2">
					{filteredConversations.length > 0 ? (
						filteredConversations.map((conv) => {
							const name = extractNameFromFields(
								conv.formSubmission?.data?.fields,
								conv.contact
							);
							const initials =
								name
									.split(" ")
									.map((part) => part[0])
									.slice(0, 2)
									.join("")
									.toUpperCase() || "UN";

							return (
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
										<AvatarFallback>{initials}</AvatarFallback>
									</Avatar>
									<div className="flex-1 overflow-hidden">
										<p className="font-medium">{name || conv.phoneNumber}</p>
										<p className="truncate text-sm text-muted-foreground">
											{conv.isActive ? "Active" : "Inactive"} -{" "}
											{conv.phoneNumber}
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
									: "Start a conversation to begin messaging"}
							</p>
						</div>
					)}
				</div>
			</div>
		</Card>
	);
}
