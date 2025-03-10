import { redirect } from "next/navigation";
import { ConversationProvider } from "../../providers/conversationProvider";
import ArchivedConversationsContent from "../../_components/archivedConversationsContent";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";

interface ArchivedConversationPageProps {
	params: {
		id: string;
	};
}

export default function ArchivedConversationPage({
	params,
}: ArchivedConversationPageProps) {
	if (!params.id) {
		redirect("/conversations/archived");
	}

	return (
		<ConversationProvider initialConversationId={params.id}>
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
