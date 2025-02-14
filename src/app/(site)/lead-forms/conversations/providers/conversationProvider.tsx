"use client";

import React, { createContext, useContext, useReducer, useEffect } from "react";
import { ConversationState, Message, Conversation, Prospect } from "../types";
import { subHours } from "date-fns";

// Dummy data
const dummyConversations: Conversation[] = [
	{
		id: 1,
		name: "John Smith",
		lastMessage: "I'm interested in your services",
		avatar: "/avatars/01.png",
		lastMessageTime: subHours(new Date(), 1),
		status: "online",
	},
	{
		id: 2,
		name: "Sarah Johnson",
		lastMessage: "When can we schedule a demo?",
		avatar: "/avatars/02.png",
		lastMessageTime: subHours(new Date(), 2),
		status: "away",
	},
	{
		id: 3,
		name: "Michael Brown",
		lastMessage: "Thanks for the information",
		avatar: "/avatars/03.png",
		lastMessageTime: subHours(new Date(), 3),
		status: "offline",
	},
];

const dummyMessages: Record<number, Message[]> = {
	1: [
		{
			id: 1,
			sender: "prospect",
			message: "Hi, I'm interested in your services",
			timestamp: subHours(new Date(), 2),
			status: "read",
		},
		{
			id: 2,
			sender: "agent",
			message: "Hello! Thank you for your interest. How can I help you today?",
			timestamp: subHours(new Date(), 2),
			status: "read",
		},
		{
			id: 3,
			sender: "prospect",
			message: "I'd like to know more about your pricing plans",
			timestamp: subHours(new Date(), 1),
			status: "delivered",
		},
	],
	2: [
		{
			id: 1,
			sender: "prospect",
			message: "When can we schedule a demo?",
			timestamp: subHours(new Date(), 3),
			status: "read",
		},
		{
			id: 2,
			sender: "agent",
			message:
				"I'd be happy to schedule a demo with you. What time works best for you?",
			timestamp: subHours(new Date(), 3),
			status: "read",
		},
	],
	3: [
		{
			id: 1,
			sender: "prospect",
			message: "Thanks for the detailed information about your product",
			timestamp: subHours(new Date(), 4),
			status: "read",
		},
		{
			id: 2,
			sender: "agent",
			message: "You're welcome! Let me know if you have any other questions.",
			timestamp: subHours(new Date(), 4),
			status: "read",
		},
		{
			id: 3,
			sender: "prospect",
			message: "I'll discuss with my team and get back to you",
			timestamp: subHours(new Date(), 3),
			status: "read",
		},
	],
};

const dummyProspects: Record<number, Prospect> = {
	1: {
		id: 1,
		name: "John Smith",
		email: "john.smith@example.com",
		phone: "+1 (555) 123-4567",
		company: "Tech Solutions Inc.",
		location: "New York, USA",
		avatar: "/avatars/01.png",
		formSubmitted: "Contact Sales Form",
		submissionDate: subHours(new Date(), 3),
		source: "LinkedIn",
		status: "Active Lead",
		tags: ["Enterprise", "High Priority"],
	},
	2: {
		id: 2,
		name: "Sarah Johnson",
		email: "sarah.j@example.com",
		phone: "+1 (555) 987-6543",
		company: "Digital Innovations Ltd",
		location: "San Francisco, USA",
		avatar: "/avatars/02.png",
		formSubmitted: "Demo Request Form",
		submissionDate: subHours(new Date(), 4),
		source: "Website",
		status: "Hot Lead",
		tags: ["Mid-Market", "Demo Scheduled"],
	},
	3: {
		id: 3,
		name: "Michael Brown",
		email: "m.brown@example.com",
		phone: "+1 (555) 456-7890",
		company: "Global Systems Corp",
		location: "Chicago, USA",
		avatar: "/avatars/03.png",
		formSubmitted: "Product Information Form",
		submissionDate: subHours(new Date(), 5),
		source: "Twitter",
		status: "Warm Lead",
		tags: ["SMB", "Product Interest"],
	},
};

const initialState: ConversationState = {
	conversations: dummyConversations,
	activeConversation: 1,
	messages: dummyMessages,
	prospects: dummyProspects,
	isLoading: false,
	error: null,
};

type Action =
	| { type: "SET_ACTIVE_CONVERSATION"; payload: number }
	| {
			type: "ADD_MESSAGE";
			payload: { conversationId: number; message: Message };
	  }
	| { type: "SET_LOADING"; payload: boolean }
	| { type: "SET_ERROR"; payload: string | null }
	| { type: "SET_CONVERSATIONS"; payload: Conversation[] }
	| {
			type: "SET_MESSAGES";
			payload: { conversationId: number; messages: Message[] };
	  }
	| {
			type: "SET_PROSPECT";
			payload: { conversationId: number; prospect: Prospect };
	  };

function conversationReducer(
	state: ConversationState,
	action: Action
): ConversationState {
	switch (action.type) {
		case "SET_ACTIVE_CONVERSATION":
			return { ...state, activeConversation: action.payload };
		case "ADD_MESSAGE":
			return {
				...state,
				messages: {
					...state.messages,
					[action.payload.conversationId]: [
						...(state.messages[action.payload.conversationId] || []),
						action.payload.message,
					],
				},
			};
		case "SET_LOADING":
			return { ...state, isLoading: action.payload };
		case "SET_ERROR":
			return { ...state, error: action.payload };
		case "SET_CONVERSATIONS":
			return { ...state, conversations: action.payload };
		case "SET_MESSAGES":
			return {
				...state,
				messages: {
					...state.messages,
					[action.payload.conversationId]: action.payload.messages,
				},
			};
		case "SET_PROSPECT":
			return {
				...state,
				prospects: {
					...state.prospects,
					[action.payload.conversationId]: action.payload.prospect,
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
	  }
	| undefined
>(undefined);

export function ConversationProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [state, dispatch] = useReducer(conversationReducer, initialState);

	const sendMessage = async (message: string) => {
		if (!state.activeConversation) return;

		const newMessage: Message = {
			id: Date.now(),
			sender: "agent",
			message,
			timestamp: new Date(),
			status: "sent",
		};

		dispatch({
			type: "ADD_MESSAGE",
			payload: {
				conversationId: state.activeConversation,
				message: newMessage,
			},
		});

		// Here you would typically make an API call to send the message
		// For now, we'll just simulate a delay and update the message status
		setTimeout(() => {
			newMessage.status = "delivered";
			dispatch({
				type: "SET_MESSAGES",
				payload: {
					conversationId: state.activeConversation!,
					messages: state.messages[state.activeConversation!].map((msg) =>
						msg.id === newMessage.id ? newMessage : msg
					),
				},
			});
		}, 1000);
	};

	// In a real application, you would fetch data here
	useEffect(() => {
		// Simulate API calls to fetch initial data
		dispatch({ type: "SET_LOADING", payload: true });

		// Simulate API delay
		setTimeout(() => {
			dispatch({ type: "SET_LOADING", payload: false });
		}, 1000);
	}, []);

	return (
		<ConversationContext.Provider value={{ state, dispatch, sendMessage }}>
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
