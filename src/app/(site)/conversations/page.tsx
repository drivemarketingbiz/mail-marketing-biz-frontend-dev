"use client";

import { ConversationProvider } from "./providers/conversationProvider";
import ConversationsContent from "./_components/conversationsContent";
import PageHeader from "@/components/pageheader";

export default function ConversationsPage() {
	return (
		<ConversationProvider>
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<PageHeader backButton title="Conversations" />
				<ConversationsContent />
			</div>
		</ConversationProvider>
	);
}
