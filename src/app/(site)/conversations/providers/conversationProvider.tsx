"use client";

import React, { createContext, useContext, useReducer, useEffect } from "react";
import { ConversationState, Message, Conversation } from "../types";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useWebSocket } from "@/providers/websocketProvider";

interface ConversationProviderProps {
	children: React.ReactNode;
	initialConversationId?: string;
}

const initialState: ConversationState = {
	conversations: [],
	activeConversation: null,
	messages: {},
	isLoading: false,
	isLoadingMessages: false,
	error: null,
};

type Action =
	| { type: "SET_ACTIVE_CONVERSATION"; payload: string | null }
	| {
			type: "ADD_MESSAGE";
			payload: { conversationId: string; message: Message };
	  }
	| { type: "SET_LOADING"; payload: boolean }
	| { type: "SET_LOADING_MESSAGES"; payload: boolean }
	| { type: "SET_ERROR"; payload: string | null }
	| { type: "SET_CONVERSATIONS"; payload: Conversation[] }
	| {
			type: "SET_MESSAGES";
			payload: { conversationId: string; messages: Message[] };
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
		case "SET_LOADING":
			return { ...state, isLoading: action.payload };
		case "SET_LOADING_MESSAGES":
			return { ...state, isLoadingMessages: action.payload };
		case "SET_ERROR":
			return { ...state, error: action.payload };
		case "SET_CONVERSATIONS":
			return { ...state, conversations: action.payload };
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
		default:
			return state;
	}
}

const ConversationContext = createContext<
	| {
			state: ConversationState;
			dispatch: React.Dispatch<Action>;
			sendMessage: (message: string) => void;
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

	const { data: conversations, isFetching: isFetchingConversations } =
		useApiQuery<Response<Conversation[]>>(
			["conversations"],
			"/sms/conversations"
		);

	const {
		data: conversationMessages,
		isFetching: isFetchingConversationMessages,
		error: messagesError,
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

	// Subscribe to WebSocket events
	useEffect(() => {
		if (!socket || !isConnected) return;

		// Subscribe to all user conversations
		subscribeToUserConversations();

		// Listen for new messages
		socket.on("new_message", (message: Message) => {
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

		return () => {
			socket.off("new_message");
			socket.off("conversation_update");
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

			// If we have an initialConversationId, validate it exists
			if (
				initialConversationId &&
				!conversations.data.find((c) => c.id === initialConversationId)
			) {
				dispatch({
					type: "SET_ERROR",
					payload: "Conversation not found",
				});
			}
		}
	}, [conversations, initialConversationId]);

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

	return (
		<ConversationContext.Provider
			value={{ state, dispatch, sendMessage, isSendingMessage }}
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
