"use client";

import { ConversationProvider } from "../providers/conversationProvider";
import ArchivedConversationsContent from "../_components/archivedConversationsContent";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";

export default function ArchivedConversationsPage() {
	return (
		<ConversationProvider>
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Archived Conversations" />
					<WebSocketStatus />
				</div>
				<ArchivedConversationsContent />
			</div>
		</ConversationProvider>
	);
}
