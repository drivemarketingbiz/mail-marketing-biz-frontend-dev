"use client";

import { ConversationProvider } from "./providers/conversationProvider";
import ConversationsContent from "./_components/conversationsContent";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";

export default function ConversationsPage() {
	return (
		<ConversationProvider>
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Conversations" />
					<WebSocketStatus />
				</div>
				<ConversationsContent />
			</div>
		</ConversationProvider>
	);
}
