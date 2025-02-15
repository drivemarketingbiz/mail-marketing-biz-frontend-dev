"use client";

import { ConversationsList } from "./conversationsList";
import { ChatInterface } from "./chatInterface";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { useConversation } from "../providers/conversationProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";

export default function ConversationsContent() {
	const router = useRouter();
	const { state, dispatch, sendMessage, isSendingMessage } = useConversation();
	const activeConversation = state.activeConversation
		? state.conversations.find((conv) => conv.id === state.activeConversation)
		: null;
	const activeMessages = state.activeConversation
		? state.messages[state.activeConversation] || []
		: [];

	if (state.isLoading) {
		return (
			<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
				<div className="col-span-3">
					<Skeleton className="h-full w-full" />
				</div>
				<div className="col-span-9">
					<Skeleton className="h-full w-full" />
				</div>
			</div>
		);
	}

	if (state.error) {
		return (
			<div className="flex h-[calc(100vh-12rem)] items-center justify-center">
				<Alert variant="destructive" className="max-w-md">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Error</AlertTitle>
					<AlertDescription>{state.error}</AlertDescription>
				</Alert>
			</div>
		);
	}

	const handleConversationSelect = (id: string) => {
		router.push(`/lead-forms/conversations/${id}`);
	};

	return (
		<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
			<div className="col-span-3">
				<ConversationsList
					conversations={state.conversations}
					onSelectConversation={handleConversationSelect}
					activeConversationId={state.activeConversation}
				/>
			</div>
			<div className="col-span-9">
				{state.activeConversation && activeConversation ? (
					<ChatInterface
						messages={activeMessages}
						onSendMessage={sendMessage}
						submitterName={
							activeConversation.formSubmission.data[
								"d686001b-e577-4fa2-a688-4b3c1a023554"
							] as string
						}
						submitterEmail={
							activeConversation.formSubmission.data[
								"46eb5e1a-c07f-402e-9805-738a11f8e511"
							] as string
						}
						isSending={isSendingMessage}
						isLoadingMessages={state.isLoadingMessages}
					/>
				) : (
					<div className="flex h-full items-center justify-center">
						<p className="text-muted-foreground">
							Select a conversation to start chatting
						</p>
					</div>
				)}
			</div>
		</div>
	);
}
