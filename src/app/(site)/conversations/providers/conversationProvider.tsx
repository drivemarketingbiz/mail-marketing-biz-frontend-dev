"use client";

import React, { createContext, useContext, useReducer, useEffect } from "react";
import { Message, Conversation } from "../types";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useWebSocket } from "@/providers/websocketProvider";

interface ConversationProviderProps {
	children: React.ReactNode;
	initialConversationId?: string;
}

export interface ConversationState {
	conversations: Conversation[];
	archivedConversations: Conversation[];
	activeConversation: string | null;
	messages: Record<string, Message[]>;
	isLoading: boolean;
	isLoadingArchived: boolean;
	isLoadingMessages: boolean;
	isArchiving: boolean;
	isUnarchiving: boolean;
	error: string | null;
}

const initialState: ConversationState = {
	conversations: [],
	archivedConversations: [],
	activeConversation: null,
	messages: {},
	isLoading: false,
	isLoadingArchived: false,
	isLoadingMessages: false,
	isArchiving: false,
	isUnarchiving: false,
	error: null,
};

type Action =
	| { type: "SET_ACTIVE_CONVERSATION"; payload: string | null }
	| {
			type: "ADD_MESSAGE";
			payload: { conversationId: string; message: Message };
	  }
	| { type: "SET_LOADING"; payload: boolean }
	| { type: "SET_LOADING_ARCHIVED"; payload: boolean }
	| { type: "SET_LOADING_MESSAGES"; payload: boolean }
	| { type: "SET_ARCHIVING"; payload: boolean }
	| { type: "SET_UNARCHIVING"; payload: boolean }
	| { type: "SET_ERROR"; payload: string | null }
	| { type: "SET_CONVERSATIONS"; payload: Conversation[] }
	| { type: "SET_ARCHIVED_CONVERSATIONS"; payload: Conversation[] }
	| {
			type: "SET_MESSAGES";
			payload: { conversationId: string; messages: Message[] };
	  }
	| { type: "ARCHIVE_CONVERSATION"; payload: string }
	| { type: "UNARCHIVE_CONVERSATION"; payload: string }
	| { type: "ADD_CONVERSATION"; payload: Conversation }
	| {
			type: "UPDATE_CONVERSATION_LATEST_MESSAGE";
			payload: { conversationId: string; message: Message };
	  };

function conversationReducer(
	state: ConversationState,
	action: Action
): ConversationState {
	switch (action.type) {
		case "SET_ACTIVE_CONVERSATION":
			return { ...state, activeConversation: action.payload, error: null };
		case "ADD_MESSAGE":
			const existingMessages =
				state.messages[action.payload.conversationId] || [];
			// Check if message with same ID already exists
			const messageExists = existingMessages.some(
				(msg) => msg.id === action.payload.message.id
			);

			// Only add the message if it doesn't already exist
			// Then sort all messages by timestamp to maintain chronological order
			return {
				...state,
				messages: {
					...state.messages,
					[action.payload.conversationId]: messageExists
						? existingMessages
						: [...existingMessages, action.payload.message].sort(
								(a, b) =>
									new Date(a.sentAt).valueOf() - new Date(b.sentAt).valueOf()
						  ),
				},
			};
		case "ADD_CONVERSATION":
			// Check if conversation already exists
			const conversationExists = state.conversations.some(
				(conv) => conv.id === action.payload.id
			);

			// Only add if it doesn't exist
			if (!conversationExists) {
				return {
					...state,
					conversations: [...state.conversations, action.payload],
				};
			}
			return state;
		case "SET_LOADING":
			return { ...state, isLoading: action.payload };
		case "SET_LOADING_ARCHIVED":
			return { ...state, isLoadingArchived: action.payload };
		case "SET_LOADING_MESSAGES":
			return { ...state, isLoadingMessages: action.payload };
		case "SET_ARCHIVING":
			return { ...state, isArchiving: action.payload };
		case "SET_UNARCHIVING":
			return { ...state, isUnarchiving: action.payload };
		case "SET_ERROR":
			return { ...state, error: action.payload };
		case "SET_CONVERSATIONS":
			return { ...state, conversations: action.payload };
		case "SET_ARCHIVED_CONVERSATIONS":
			return { ...state, archivedConversations: action.payload };
		case "SET_MESSAGES":
			return {
				...state,
				messages: {
					...state.messages,
					[action.payload.conversationId]: action.payload.messages
						.filter(
							(message, index, self) =>
								// Filter out duplicates based on message ID
								index === self.findIndex((m) => m.id === message.id)
						)
						// Sort messages by timestamp
						.sort(
							(a, b) =>
								new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime()
						),
				},
			};
		case "ARCHIVE_CONVERSATION":
			// If the archived conversation is the active one, clear the active conversation
			const newActiveConversation =
				state.activeConversation === action.payload
					? null
					: state.activeConversation;

			// Find the conversation being archived
			const conversationToArchive = state.conversations.find(
				(conv) => conv.id === action.payload
			);

			if (!conversationToArchive) {
				return state;
			}

			// Filter out the archived conversation from the active list
			return {
				...state,
				activeConversation: newActiveConversation,
				conversations: state.conversations.filter(
					(conv) => conv.id !== action.payload
				),
				// Add the archived conversation to the archived list
				archivedConversations: [
					...state.archivedConversations,
					{ ...conversationToArchive, isActive: false },
				],
			};
		case "UNARCHIVE_CONVERSATION":
			// Find the conversation being unarchived
			const conversationToUnarchive = state.archivedConversations.find(
				(conv) => conv.id === action.payload
			);

			if (!conversationToUnarchive) {
				return state;
			}

			// Filter out the unarchived conversation from the archived list
			return {
				...state,
				archivedConversations: state.archivedConversations.filter(
					(conv) => conv.id !== action.payload
				),
				// Add the unarchived conversation to the active list
				conversations: [
					...state.conversations,
					{ ...conversationToUnarchive, isActive: true },
				],
			};
		case "UPDATE_CONVERSATION_LATEST_MESSAGE":
			return {
				...state,
				conversations: state.conversations.map((conv) =>
					conv.id === action.payload.conversationId
						? { ...conv, latestMessage: action.payload.message }
						: conv
				),
			};
		default:
			return state;
	}
}

const ConversationContext = createContext<
	| {
			state: ConversationState;
			dispatch: React.Dispatch<Action>;
			sendMessage: (message: string) => void;
			archiveConversation: (
				conversationId: string,
				onSuccess?: () => void
			) => Promise<void>;
			unarchiveConversation: (
				conversationId: string,
				onSuccess?: () => void
			) => Promise<void>;
			loadArchivedConversations: () => void;
			isSendingMessage: boolean;
	  }
	| undefined
>(undefined);

export function ConversationProvider({
	children,
	initialConversationId,
}: ConversationProviderProps) {
	const [state, dispatch] = useReducer(conversationReducer, {
		...initialState,
		activeConversation: initialConversationId || null,
	});
	const showErrorToast = useErrorToast();
	const {
		socket,
		isConnected,
		subscribeToConversation,
		subscribeToUserConversations,
	} = useWebSocket();

	const {
		data: conversations,
		isFetching: isFetchingConversations,
		refetch: refetchConversations,
	} = useApiQuery<Response<Conversation[]>>(
		["conversations"],
		"/sms/conversations"
	);

	const {
		data: archivedConversations,
		isFetching: isFetchingArchivedConversations,
		refetch: refetchArchivedConversations,
	} = useApiQuery<Response<Conversation[]>>(
		["archivedConversations"],
		"/sms/conversations/archived",
		{
			enabled: !!initialConversationId, // Enable fetching archived conversations if we have an initialConversationId
		}
	);

	const {
		data: conversationMessages,
		isFetching: isFetchingConversationMessages,
		error: messagesError,
		refetch: refetchMessages,
	} = useApiQuery<Response<Message[]>>(
		["conversationMessages", state.activeConversation || ""],
		typeof state.activeConversation === "string"
			? `/sms/conversations/${state.activeConversation}/messages`
			: null,
		{
			enabled: !!state.activeConversation,
		}
	);

	const { mutate: sendMessageMutation, isPending: isSendingMessage } =
		useApiMutation<Response<Message>, { content: string }, { id: string }>(
			(params) => `/sms/conversations/${params.id}/messages`,
			"POST",
			{
				onSuccess: (data) => {
					dispatch({
						type: "SET_MESSAGES",
						payload: {
							conversationId: state.activeConversation!,
							messages: state.messages[state.activeConversation!].map((msg) =>
								msg.twilioStatus === "sending" ? data.data : msg
							),
						},
					});
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const { mutate: archiveConversationMutation } = useApiMutation<
		Response<any>,
		null,
		{ id: string }
	>((params) => `/sms/conversations/${params.id}/archive`, "POST", {
		onSuccess: () => {
			// Refetch both active and archived conversations to ensure lists are up to date
			refetchConversations();
			refetchArchivedConversations();
			dispatch({ type: "SET_ARCHIVING", payload: false });
		},
		onError: (error) => {
			dispatch({ type: "SET_ARCHIVING", payload: false });
			showErrorToast(error);
		},
	});

	const { mutate: unarchiveConversationMutation } = useApiMutation<
		Response<any>,
		null,
		{ id: string }
	>((params) => `/sms/conversations/${params.id}/unarchive`, "POST", {
		onSuccess: () => {
			// Refetch both active and archived conversations to ensure lists are up to date
			refetchConversations();
			refetchArchivedConversations();
			dispatch({ type: "SET_UNARCHIVING", payload: false });
		},
		onError: (error) => {
			dispatch({ type: "SET_UNARCHIVING", payload: false });
			showErrorToast(error);
		},
	});

	// Subscribe to WebSocket events
	useEffect(() => {
		if (!socket || !isConnected) return;

		// Subscribe to all user conversations
		subscribeToUserConversations();

		// Listen for new messages
		socket.on("new_message", (message: Message) => {
			// Find the conversation this message belongs to
			const conversation = state.conversations.find(
				(conv) => conv.id === message.conversationId
			);

			// If the conversation exists in our active list
			if (conversation) {
				// If we already have messages for this conversation
				if (state.messages[message.conversationId]) {
					// Check if this message already exists in the conversation
					const messageExists = state.messages[message.conversationId].some(
						(msg) => msg.id === message.id
					);

					// Only dispatch if the message doesn't already exist
					if (!messageExists) {
						dispatch({
							type: "ADD_MESSAGE",
							payload: {
								conversationId: message.conversationId,
								message,
							},
						});
					}
				} else {
					// If we don't have messages for this conversation yet, initialize with this message
					dispatch({
						type: "SET_MESSAGES",
						payload: {
							conversationId: message.conversationId,
							messages: [message],
						},
					});

					// If this is the active conversation, fetch all messages to ensure we have the complete history
					if (state.activeConversation === message.conversationId) {
						refetchMessages();
					}
				}

				// Update the conversation in the list to show it has a new message
				dispatch({
					type: "UPDATE_CONVERSATION_LATEST_MESSAGE",
					payload: {
						conversationId: message.conversationId,
						message,
					},
				});
			} else {
				// If the conversation is not in our active list, refetch conversations
				// This handles the case where a new conversation was created or an archived one was unarchived
				refetchConversations();
			}
		});

		// Listen for conversation updates
		socket.on("conversation_update", (updatedConversation: Conversation) => {
			dispatch({
				type: "SET_CONVERSATIONS",
				payload: state.conversations.map((conv) =>
					conv.id === updatedConversation.id ? updatedConversation : conv
				),
			});
		});

		// Listen for new conversations
		socket.on("new_conversation", (newConversation: Conversation) => {
			dispatch({
				type: "ADD_CONVERSATION",
				payload: newConversation,
			});
		});

		return () => {
			socket.off("new_message");
			socket.off("conversation_update");
			socket.off("new_conversation");
		};
	}, [socket, isConnected, state.conversations, state.messages]);

	// Subscribe to active conversation
	useEffect(() => {
		if (socket && isConnected && state.activeConversation) {
			subscribeToConversation(state.activeConversation);
		}
	}, [socket, isConnected, state.activeConversation]);

	useEffect(() => {
		dispatch({
			type: "SET_LOADING",
			payload: isFetchingConversations,
		});
	}, [isFetchingConversations]);

	useEffect(() => {
		dispatch({
			type: "SET_LOADING_MESSAGES",
			payload: isFetchingConversationMessages,
		});
	}, [isFetchingConversationMessages]);

	useEffect(() => {
		if (conversations?.data) {
			dispatch({ type: "SET_CONVERSATIONS", payload: conversations.data });

			// If we have an initialConversationId, check if it exists in active conversations
			if (
				initialConversationId &&
				conversations.data.find((c) => c.id === initialConversationId)
			) {
				// Conversation found in active conversations, no need to check archived
				dispatch({ type: "SET_ERROR", payload: null });
			}
		}
	}, [conversations, initialConversationId]);

	useEffect(() => {
		if (archivedConversations?.data) {
			dispatch({
				type: "SET_ARCHIVED_CONVERSATIONS",
				payload: archivedConversations.data,
			});

			// If we have an initialConversationId and it wasn't found in active conversations,
			// check if it exists in archived conversations
			if (
				initialConversationId &&
				!conversations?.data?.find((c) => c.id === initialConversationId) &&
				archivedConversations.data.find((c) => c.id === initialConversationId)
			) {
				// Conversation found in archived conversations
				dispatch({ type: "SET_ERROR", payload: null });
			} else if (
				initialConversationId &&
				!conversations?.data?.find((c) => c.id === initialConversationId) &&
				!archivedConversations.data.find((c) => c.id === initialConversationId)
			) {
				// Conversation not found in either active or archived conversations
				dispatch({
					type: "SET_ERROR",
					payload: "Conversation not found",
				});
			}
		}
	}, [archivedConversations, initialConversationId, conversations?.data]);

	useEffect(() => {
		if (conversationMessages?.data && state.activeConversation) {
			dispatch({
				type: "SET_MESSAGES",
				payload: {
					conversationId: state.activeConversation,
					messages: conversationMessages.data,
				},
			});
		}
	}, [conversationMessages, state.activeConversation]);

	useEffect(() => {
		if (messagesError) {
			dispatch({
				type: "SET_ERROR",
				payload:
					messagesError.message ||
					"An error occurred while loading the conversation",
			});
		}
	}, [messagesError]);

	const sendMessage = async (message: string) => {
		if (!state.activeConversation) return;

		const newMessage: Message = {
			id: Date.now().toString(),
			conversationId: state.activeConversation,
			content: message,
			direction: "outbound",
			senderIdentifier: "system",
			sentAt: new Date().toISOString(),
			twilioMessageId: "",
			twilioStatus: "sending",
			campaignId: null,
			fromCampaign: false,
		};

		dispatch({
			type: "ADD_MESSAGE",
			payload: {
				conversationId: state.activeConversation,
				message: newMessage,
			},
		});

		sendMessageMutation({
			params: { id: state.activeConversation },
			body: { content: message },
		});
	};

	const archiveConversation = async (
		conversationId: string,
		onSuccess?: () => void
	): Promise<void> => {
		// Set loading state
		dispatch({ type: "SET_ARCHIVING", payload: true });

		try {
			// Call the API to archive the conversation
			await new Promise<void>((resolve, reject) => {
				archiveConversationMutation(
					{
						params: { id: conversationId },
						body: null,
					},
					{
						onSuccess: () => resolve(),
						onError: (error) => reject(error),
					}
				);
			});

			// Clear active conversation if it's the one being archived
			if (state.activeConversation === conversationId) {
				dispatch({ type: "SET_ACTIVE_CONVERSATION", payload: null });
			}

			// Call the onSuccess callback if provided
			if (onSuccess) {
				onSuccess();
			}
		} catch (error) {
			console.error("Error archiving conversation:", error);
		}
	};

	const unarchiveConversation = async (
		conversationId: string,
		onSuccess?: () => void
	): Promise<void> => {
		// Set loading state
		dispatch({ type: "SET_UNARCHIVING", payload: true });

		try {
			// Call the API to unarchive the conversation
			await new Promise<void>((resolve, reject) => {
				unarchiveConversationMutation(
					{
						params: { id: conversationId },
						body: null,
					},
					{
						onSuccess: () => resolve(),
						onError: (error) => reject(error),
					}
				);
			});

			// Call the onSuccess callback if provided
			if (onSuccess) {
				onSuccess();
			}
		} catch (error) {
			console.error("Error unarchiving conversation:", error);
		}
	};

	const loadArchivedConversations = () => {
		dispatch({ type: "SET_LOADING_ARCHIVED", payload: true });
		refetchArchivedConversations().finally(() => {
			dispatch({ type: "SET_LOADING_ARCHIVED", payload: false });
		});
	};

	return (
		<ConversationContext.Provider
			value={{
				state,
				dispatch,
				sendMessage,
				archiveConversation,
				unarchiveConversation,
				loadArchivedConversations,
				isSendingMessage,
			}}
		>
			{children}
		</ConversationContext.Provider>
	);
}

export function useConversation() {
	const context = useContext(ConversationContext);
	if (context === undefined) {
		throw new Error(
			"useConversation must be used within a ConversationProvider"
		);
	}
	return context;
}
