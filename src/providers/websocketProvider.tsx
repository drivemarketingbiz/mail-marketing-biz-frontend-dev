"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/hooks/useAuth";

interface WebSocketContextType {
	socket: Socket | null;
	isConnected: boolean;
	subscribeToConversation: (conversationId: string) => void;
	unsubscribeFromConversation: (conversationId: string) => void;
	subscribeToUserConversations: () => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(
	undefined
);

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
	const [socket, setSocket] = useState<Socket | null>(null);
	const [isConnected, setIsConnected] = useState(false);
	const { token } = useAuth();

	useEffect(() => {
		if (!token) return;

		// Get the base URL from the environment or use a default
		const baseUrl = process.env.NEXT_PUBLIC_API_URL || window.location.origin;
		const socketUrl = baseUrl.replace(/^http/, "ws");

		// Create socket connection with authentication
		const socketInstance = io(`${socketUrl}/sms`, {
			auth: {
				token,
			},
			transports: ["websocket"],
			reconnection: true,
			reconnectionAttempts: 5,
			reconnectionDelay: 1000,
		});

		// Set up event listeners
		socketInstance.on("connect", () => {
			console.log("Connected to SMS WebSocket");
			setIsConnected(true);
		});

		socketInstance.on("disconnect", () => {
			console.log("Disconnected from SMS WebSocket");
			setIsConnected(false);
		});

		socketInstance.on("connect_error", (error) => {
			console.error("WebSocket connection error:", error);
			setIsConnected(false);
		});

		setSocket(socketInstance);

		// Cleanup on unmount
		return () => {
			socketInstance.disconnect();
			setSocket(null);
			setIsConnected(false);
		};
	}, [token]);

	// Function to subscribe to a specific conversation
	const subscribeToConversation = (conversationId: string) => {
		if (socket && isConnected) {
			socket.emit("subscribe_conversation", { conversationId });
		}
	};

	// Function to unsubscribe from a specific conversation
	const unsubscribeFromConversation = (conversationId: string) => {
		if (socket && isConnected) {
			socket.emit("unsubscribe_conversation", { conversationId });
		}
	};

	// Function to subscribe to all user conversations
	const subscribeToUserConversations = () => {
		if (socket && isConnected) {
			socket.emit("subscribe_user_conversations");
		}
	};

	return (
		<WebSocketContext.Provider
			value={{
				socket,
				isConnected,
				subscribeToConversation,
				unsubscribeFromConversation,
				subscribeToUserConversations,
			}}
		>
			{children}
		</WebSocketContext.Provider>
	);
}

export function useWebSocket() {
	const context = useContext(WebSocketContext);
	if (context === undefined) {
		throw new Error("useWebSocket must be used within a WebSocketProvider");
	}
	return context;
}
