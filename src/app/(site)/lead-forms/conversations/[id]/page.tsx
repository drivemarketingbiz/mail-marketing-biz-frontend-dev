import { redirect } from "next/navigation";
import { ConversationProvider } from "../providers/conversationProvider";
import ConversationsContent from "../_components/conversationsContent";
import PageHeader from "@/components/pageheader";

interface ConversationPageProps {
	params: {
		id: string;
	};
}

export default function ConversationPage({ params }: ConversationPageProps) {
	if (!params.id) {
		redirect("/lead-forms/conversations");
	}

	return (
		<ConversationProvider initialConversationId={params.id}>
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<PageHeader backButton title="Conversations" />
				<ConversationsContent />
			</div>
		</ConversationProvider>
	);
}
