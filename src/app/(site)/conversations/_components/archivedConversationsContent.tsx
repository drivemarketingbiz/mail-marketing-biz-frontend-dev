"use client";

import { ArchivedConversationsList } from "./archivedConversationsList";
import { ChatInterface } from "./chatInterface";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, MessageSquare, Archive } from "lucide-react";
import { useConversation } from "../providers/conversationProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { extractNameFromFields, extractEmailFromFields } from "@/lib/utils";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ContactStatus } from "@/interfaces/contact";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";

export default function ArchivedConversationsContent() {
	const router = useRouter();
	const {
		state,
		sendMessage,
		isSendingMessage,
		unarchiveConversation,
		loadArchivedConversations,
	} = useConversation();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	useEffect(() => {
		loadArchivedConversations();
	}, []);

	const activeConversation = state.activeConversation
		? state.archivedConversations.find(
				(conv) => conv.id === state.activeConversation
		  )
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
	};

	if (state.isLoadingArchived) {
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
		router.push(`/conversations/archived/${id}`);
	};

	const handleUnarchiveConversation = async () => {
		if (state.activeConversation) {
			await unarchiveConversation(state.activeConversation, () => {
				router.push("/conversations");
			});
		}
	};

	return (
		<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
			<div className="col-span-3 overflow-y-auto">
				<div className="mb-4">
					<Link href="/conversations" className="w-full">
						<Button
							variant="outline"
							className="w-full flex items-center justify-center"
						>
							<Archive className="h-4 w-4 mr-2" />
							<span>View Active Conversations</span>
						</Button>
					</Link>
				</div>
				<ArchivedConversationsList
					conversations={state.archivedConversations}
					onSelectConversation={handleConversationSelect}
					activeConversationId={state.activeConversation}
					isUnarchiving={state.isUnarchiving}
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
						onArchive={handleUnarchiveConversation}
						isArchived={true}
						isArchiving={state.isUnarchiving}
						showArchiveButton={true} // Allow unarchiving for all users including free
						contact={
							activeConversation.contact?.id
								? {
										id: activeConversation.contact.id,
										status: undefined,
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
								No Archived Conversation Selected
							</h2>
							<p className="text-muted-foreground">
								Select an archived conversation from the list to view its
								messages.
							</p>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
