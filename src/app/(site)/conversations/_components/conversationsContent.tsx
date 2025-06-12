"use client";

import { ConversationsList } from "./conversationsList";
import { ChatInterface } from "./chatInterface";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, MessageSquare } from "lucide-react";
import { useConversation } from "../providers/conversationProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { extractNameFromFields, extractEmailFromFields } from "@/lib/utils";
import { useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ContactStatus } from "@/interfaces/contact";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useQueryClient } from "@tanstack/react-query";
import { useUserPlan } from "@/hooks/useUserPlan";

export default function ConversationsContent() {
	const router = useRouter();
	const { state, sendMessage, isSendingMessage, archiveConversation } =
		useConversation();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const queryClient = useQueryClient();
	const { isFreePlan } = useUserPlan();
	const activeConversation = state.activeConversation
		? state.conversations.find((conv) => conv.id === state.activeConversation)
		: null;
	const activeMessages = state.activeConversation
		? state.messages[state.activeConversation] || []
		: [];

	// Update contact status
	const updateContactStatus = useApiMutation<
		Response<any>,
		{ statusId: string | null },
		{ id: string }
	>(
		(params: { id: string }) => `/contacts/contact/${params.id}/status`,
		"PATCH",
		{
			onSuccess: (data) => {
				toast({
					title: "Status updated",
					description: "Contact status has been updated successfully.",
				});

				// Need to refresh conversation data to show updated status
				router.refresh();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const handleStatusChange = (
		contactId: string,
		status: ContactStatus | null
	) => {
		if (!contactId) return;

		updateContactStatus.mutate({
			params: { id: contactId },
			body: {
				statusId: status?.id || null,
			},
		});

		queryClient.invalidateQueries({
			queryKey: ["conversations"],
		});
	};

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
		router.push(`/conversations/${id}`);
	};

	const handleArchiveConversation = async () => {
		if (state.activeConversation) {
			await archiveConversation(state.activeConversation, () => {
				router.push("/conversations");
			});
		}
	};

	return (
		<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
			<div className="col-span-3 overflow-y-auto">
				<ConversationsList
					conversations={state.conversations}
					onSelectConversation={handleConversationSelect}
					activeConversationId={state.activeConversation}
				/>
			</div>
			<div className="col-span-9 overflow-y-auto">
				{state.activeConversation && activeConversation ? (
					<ChatInterface
						messages={activeMessages}
						onSendMessage={sendMessage}
						submitterName={extractNameFromFields(
							activeConversation.formSubmission?.data?.fields,
							activeConversation.contact
						)}
						submitterEmail={extractEmailFromFields(
							activeConversation.formSubmission?.data?.fields,
							activeConversation.contact
						)}
						isSending={isSendingMessage}
						isLoadingMessages={state.isLoadingMessages}
						onArchive={handleArchiveConversation}
						isArchiving={state.isArchiving}
						showArchiveButton={!isFreePlan}
						contact={
							activeConversation.contact?.id
								? {
										id: activeConversation.contact.id,
										status: activeConversation.contact.status,
								  }
								: null
						}
						onStatusChange={(status) => {
							if (activeConversation.contact?.id) {
								handleStatusChange(activeConversation.contact.id, status);
							}
						}}
					/>
				) : (
					<div className="flex flex-col items-center justify-center h-full">
						<div className="max-w-md text-center space-y-4">
							<MessageSquare className="h-12 w-12 text-muted-foreground mx-auto" />
							<h2 className="text-2xl font-semibold tracking-tight">
								No Conversation Selected
							</h2>
							<p className="text-muted-foreground">
								Select a conversation from the list or start a new one to begin
								messaging.
							</p>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
