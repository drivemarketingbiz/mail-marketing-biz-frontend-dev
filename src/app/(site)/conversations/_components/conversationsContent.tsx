"use client";

import { ConversationsList } from "./conversationsList";
import { ChatInterface } from "./chatInterface";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, MessageSquare } from "lucide-react";
import { useConversation } from "../providers/conversationProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";

export default function ConversationsContent() {
	const router = useRouter();
	const { state, sendMessage, isSendingMessage } = useConversation();
	const activeConversation = state.activeConversation
		? state.conversations.find((conv) => conv.id === state.activeConversation)
		: null;
	const activeMessages = state.activeConversation
		? state.messages[state.activeConversation] || []
		: [];

	// Add a function to extract the submitter's name from various possible field names
	const getSubmitterName = () => {
		if (!activeConversation?.formSubmission?.data?.fields) return "Unknown";

		const fields = activeConversation.formSubmission.data.fields;

		// Check for various possible name field formats in order of preference
		const nameFields = [
			"Full Name",
			"FullName",
			"Name",
			"full name",
			"name",
			"First Name Last Name",
			"first name last name",
		];

		// Try to find a matching field
		for (const fieldName of nameFields) {
			if (fields[fieldName]?.value) {
				return fields[fieldName].value.toString();
			}
		}

		// If no direct match, try to combine first name and last name fields if both exist
		if (fields["First Name"]?.value && fields["Last Name"]?.value) {
			return `${fields["First Name"].value} ${fields["Last Name"].value}`;
		}

		if (fields["FirstName"]?.value && fields["LastName"]?.value) {
			return `${fields["FirstName"].value} ${fields["LastName"].value}`;
		}

		if (fields["first name"]?.value && fields["last name"]?.value) {
			return `${fields["first name"].value} ${fields["last name"].value}`;
		}

		// If nothing found, return Unknown
		return "Unknown";
	};

	// Similarly, create a function for email
	const getSubmitterEmail = () => {
		if (!activeConversation?.formSubmission?.data?.fields) return "";

		const fields = activeConversation.formSubmission.data.fields;

		// Check for various possible email field formats
		const emailFields = [
			"Email Address",
			"EmailAddress",
			"Email",
			"email address",
			"email",
			"e-mail",
		];

		// Try to find a matching field
		for (const fieldName of emailFields) {
			if (fields[fieldName]?.value) {
				return fields[fieldName].value.toString();
			}
		}

		return "";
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
						submitterName={getSubmitterName()}
						submitterEmail={getSubmitterEmail()}
						isSending={isSendingMessage}
						isLoadingMessages={state.isLoadingMessages}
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
