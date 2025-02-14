"use client";

import { ConversationsList } from "./_components/conversationsList";
import { ChatInterface } from "./_components/chatInterface";
import { ProspectDetails } from "./_components/prospectDetails";
import PageHeader from "@/components/pageheader";
import {
	ConversationProvider,
	useConversation,
} from "./providers/conversationProvider";
import { Skeleton } from "@/components/ui/skeleton";

function ConversationsContent() {
	const { state, dispatch, sendMessage } = useConversation();
	const activeProspect = state.activeConversation
		? state.prospects[state.activeConversation]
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
				<div className="col-span-6">
					<Skeleton className="h-full w-full" />
				</div>
				<div className="col-span-3">
					<Skeleton className="h-full w-full" />
				</div>
			</div>
		);
	}

	if (state.error) {
		return (
			<div className="flex h-[calc(100vh-12rem)] items-center justify-center">
				<div className="text-center">
					<h2 className="text-lg font-semibold text-red-600">Error</h2>
					<p className="text-muted-foreground">{state.error}</p>
				</div>
			</div>
		);
	}

	return (
		<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
			<div className="col-span-3">
				<ConversationsList
					conversations={state.conversations}
					onSelectConversation={(id) =>
						dispatch({ type: "SET_ACTIVE_CONVERSATION", payload: id })
					}
					activeConversationId={state.activeConversation || undefined}
				/>
			</div>
			<div className="col-span-6">
				{state.activeConversation && activeProspect ? (
					<ChatInterface
						messages={activeMessages}
						onSendMessage={sendMessage}
						prospectName={activeProspect.name}
						prospectAvatar={activeProspect.avatar}
					/>
				) : (
					<div className="flex h-full items-center justify-center">
						<p className="text-muted-foreground">
							Select a conversation to start chatting
						</p>
					</div>
				)}
			</div>
			<div className="col-span-3">
				{activeProspect ? (
					<ProspectDetails prospect={activeProspect} />
				) : (
					<div className="flex h-full items-center justify-center">
						<p className="text-muted-foreground">No prospect selected</p>
					</div>
				)}
			</div>
		</div>
	);
}

export default function ConversationsPage() {
	return (
		<ConversationProvider>
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<PageHeader
					backButton
					title="Conversations"
					description="Manage and respond to your form submission conversations"
				/>
				<ConversationsContent />
			</div>
		</ConversationProvider>
	);
}
