"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/use-toast";

export interface Notification {
	id: string;
	userId: string;
	type: "user_signed_in" | string;
	title: string;
	message: string;
	data?: any;
	isRead: boolean;
	createdAt: string;
	updatedAt: string;
}

interface NotificationsContextType {
	socket: Socket | null;
	isConnected: boolean;
	notifications: Notification[];
	unreadCount: number;
	subscribeToNotifications: () => void;
	unsubscribeFromNotifications: () => void;
	markAsRead: (notificationId: string) => void;
	markAllAsRead: () => void;
}

const NotificationsContext = createContext<
	NotificationsContextType | undefined
>(undefined);

export function NotificationsProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [socket, setSocket] = useState<Socket | null>(null);
	const [isConnected, setIsConnected] = useState(false);
	const [notifications, setNotifications] = useState<Notification[]>([]);
	const [unreadCount, setUnreadCount] = useState(0);
	const { token } = useAuth();
	const { toast } = useToast();

	useEffect(() => {
		if (!token) {
			console.log(
				"[PROD-DEBUG] No token available, skipping WebSocket connection"
			);
			return;
		}

		// Get the base URL from the environment or use a default
		const baseUrl = process.env.NEXT_PUBLIC_API_URL || window.location.origin;

		console.log("[PROD-DEBUG] Environment details:");
		console.log("[PROD-DEBUG] NODE_ENV:", process.env.NODE_ENV);
		console.log(
			"[PROD-DEBUG] NEXT_PUBLIC_API_URL:",
			process.env.NEXT_PUBLIC_API_URL
		);
		console.log(
			"[PROD-DEBUG] window.location.origin:",
			typeof window !== "undefined" ? window.location.origin : "N/A"
		);
		console.log("[PROD-DEBUG] Computed baseUrl:", baseUrl);

		// For WebSocket, we don't need to change protocol for socket.io
		// Socket.io handles the protocol negotiation automatically
		const socketUrl = baseUrl;

		console.log(
			"[PROD-DEBUG] Connecting to notifications WebSocket:",
			`${socketUrl}/notifications`
		);
		console.log("[PROD-DEBUG] Using token:", token.substring(0, 20) + "...");

		// Create socket connection with authentication
		const socketInstance = io(`${socketUrl}/notifications`, {
			auth: {
				token,
			},
			transports: ["websocket", "polling"], // Allow fallback to polling
			reconnection: true,
			reconnectionAttempts: 5,
			reconnectionDelay: 1000,
			timeout: 20000,
		});

		console.log("[PROD-DEBUG] Socket instance created with config:", {
			url: `${socketUrl}/notifications`,
			transports: ["websocket", "polling"],
			reconnection: true,
			reconnectionAttempts: 5,
			reconnectionDelay: 1000,
			timeout: 20000,
		});

		// Set up event listeners
		socketInstance.on("connect", () => {
			console.log("[PROD-DEBUG] ✅ Connected to Notifications WebSocket");
			console.log("[PROD-DEBUG] Socket ID:", socketInstance.id);
			console.log("[PROD-DEBUG] Socket connected:", socketInstance.connected);
			console.log(
				"[PROD-DEBUG] Socket transport:",
				socketInstance.io.engine.transport.name
			);
			setIsConnected(true);
			// Auto-subscribe to notifications on connect
			socketInstance.emit("subscribe_notifications");
			console.log("[PROD-DEBUG] 📡 Sent subscribe_notifications event");
		});

		socketInstance.on("disconnect", (reason) => {
			console.log(
				"[PROD-DEBUG] ❌ Disconnected from Notifications WebSocket:",
				reason
			);
			console.log("[PROD-DEBUG] Disconnect details:", {
				reason,
				connected: socketInstance.connected,
				socketId: socketInstance.id,
			});
			setIsConnected(false);
		});

		socketInstance.on("connect_error", (error) => {
			console.error(
				"[PROD-DEBUG] 🚨 Notifications WebSocket connection error:",
				error
			);
			console.error("[PROD-DEBUG] Error details:", {
				message: error.message,
				description: (error as any).description || "N/A",
				context: (error as any).context || "N/A",
				type: (error as any).type || "N/A",
				stack: error.stack,
			});
			console.error("[PROD-DEBUG] Socket state during error:", {
				connected: socketInstance.connected,
				socketId: socketInstance.id,
				transport: socketInstance.io.engine?.transport?.name || "N/A",
			});
			setIsConnected(false);
		});

		// Listen for subscription confirmation
		socketInstance.on("subscription_confirmed", (data) => {
			console.log("[PROD-DEBUG] ✅ Subscription confirmed:", data);
		});

		// Listen for new notifications
		socketInstance.on("new_notification", (notification: Notification) => {
			console.log("[PROD-DEBUG] 🔔 Received new notification:", notification);

			// Add to notifications list
			setNotifications((prev) => [notification, ...prev]);
			setUnreadCount((prev) => prev + 1);

			// Show toast notification
			toast({
				title: notification.title,
				description: notification.message,
			});
		});

		// Listen for notification updates
		socketInstance.on(
			"notification_update",
			(updatedNotification: Partial<Notification>) => {
				console.log(
					"[PROD-DEBUG] 📝 Received notification update:",
					updatedNotification
				);
				setNotifications((prev) =>
					prev.map((notif) =>
						notif.id === updatedNotification.id
							? { ...notif, ...updatedNotification }
							: notif
					)
				);

				// Update unread count if notification was marked as read
				if (updatedNotification.isRead) {
					setUnreadCount((prev) => Math.max(0, prev - 1));
				}
			}
		);

		setSocket(socketInstance);

		// Cleanup on unmount
		return () => {
			console.log("[PROD-DEBUG] 🧹 Cleaning up WebSocket connection");
			socketInstance.disconnect();
			setSocket(null);
			setIsConnected(false);
		};
	}, [token, toast]);

	// Function to subscribe to notifications
	const subscribeToNotifications = () => {
		if (socket && isConnected) {
			console.log("[PROD-DEBUG] 📡 Manually subscribing to notifications");
			socket.emit("subscribe_notifications");
		} else {
			console.warn("[PROD-DEBUG] Cannot subscribe - socket not connected:", {
				hasSocket: !!socket,
				isConnected,
				socketId: socket?.id,
			});
		}
	};

	// Function to unsubscribe from notifications
	const unsubscribeFromNotifications = () => {
		if (socket && isConnected) {
			console.log("[PROD-DEBUG] 📡 Unsubscribing from notifications");
			socket.emit("unsubscribe_notifications");
		}
	};

	// Function to mark notification as read
	const markAsRead = async (notificationId: string) => {
		try {
			console.log("[PROD-DEBUG] Marking notification as read:", notificationId);
			// Make API call to mark as read
			const response = await fetch(
				`${
					process.env.NEXT_PUBLIC_API_URL || ""
				}/notifications/${notificationId}/read`,
				{
					method: "PATCH",
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json",
					},
				}
			);

			if (response.ok) {
				console.log("[PROD-DEBUG] Successfully marked notification as read");
				// Update local state
				setNotifications((prev) =>
					prev.map((notif) =>
						notif.id === notificationId ? { ...notif, isRead: true } : notif
					)
				);
				setUnreadCount((prev) => Math.max(0, prev - 1));
			} else {
				console.error(
					"[PROD-DEBUG] Failed to mark notification as read:",
					response.status,
					response.statusText
				);
			}
		} catch (error) {
			console.error("[PROD-DEBUG] Error marking notification as read:", error);
		}
	};

	// Function to mark all notifications as read
	const markAllAsRead = async () => {
		try {
			console.log("[PROD-DEBUG] Marking all notifications as read");
			// Make API call to mark all as read
			const response = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL || ""}/notifications/mark-all-read`,
				{
					method: "PATCH",
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json",
					},
				}
			);

			if (response.ok) {
				console.log(
					"[PROD-DEBUG] Successfully marked all notifications as read"
				);
				// Update local state
				setNotifications((prev) =>
					prev.map((notif) => ({ ...notif, isRead: true }))
				);
				setUnreadCount(0);
			} else {
				console.error(
					"[PROD-DEBUG] Failed to mark all notifications as read:",
					response.status,
					response.statusText
				);
			}
		} catch (error) {
			console.error(
				"[PROD-DEBUG] Error marking all notifications as read:",
				error
			);
		}
	};

	// Load initial notifications when connected
	useEffect(() => {
		if (token && isConnected) {
			const loadNotifications = async () => {
				try {
					console.log("[PROD-DEBUG] 📥 Loading initial notifications...");
					const response = await fetch(
						`${process.env.NEXT_PUBLIC_API_URL || ""}/notifications`,
						{
							headers: {
								Authorization: `Bearer ${token}`,
							},
						}
					);

					if (response.ok) {
						const responseData = await response.json();
						console.log("[PROD-DEBUG] ✅ Loaded notifications response:", {
							statusCode: response.status,
							hasData: !!responseData.data,
							dataLength: responseData.data?.length || 0,
						});
						// Handle the wrapped response format: { success, data, meta }
						const data = responseData.data || [];

						// Ensure data is an array
						const notificationsArray = Array.isArray(data) ? data : [];
						setNotifications(notificationsArray);

						// Count unread notifications
						const unread = notificationsArray.filter(
							(notif: Notification) => !notif.isRead
						).length;
						setUnreadCount(unread);
						console.log(
							`[PROD-DEBUG] 📊 Found ${notificationsArray.length} notifications, ${unread} unread`
						);
					} else {
						console.error(
							"[PROD-DEBUG] ❌ Failed to load notifications:",
							response.status,
							response.statusText
						);
					}
				} catch (error) {
					console.error("[PROD-DEBUG] ❌ Error loading notifications:", error);
				}
			};

			loadNotifications();
		}
	}, [token, isConnected]);

	return (
		<NotificationsContext.Provider
			value={{
				socket,
				isConnected,
				notifications,
				unreadCount,
				subscribeToNotifications,
				unsubscribeFromNotifications,
				markAsRead,
				markAllAsRead,
			}}
		>
			{children}
		</NotificationsContext.Provider>
	);
}

export function useNotifications() {
	const context = useContext(NotificationsContext);
	if (context === undefined) {
		throw new Error(
			"useNotifications must be used within a NotificationsProvider"
		);
	}
	return context;
}
