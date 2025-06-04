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
			console.log("No token available, skipping WebSocket connection");
			return;
		}

		// Get the base URL from the environment or use a default
		const baseUrl = process.env.NEXT_PUBLIC_API_URL || window.location.origin;

		// For WebSocket, we don't need to change protocol for socket.io
		// Socket.io handles the protocol negotiation automatically
		const socketUrl = baseUrl;

		console.log(
			"Connecting to notifications WebSocket:",
			`${socketUrl}/notifications`
		);
		console.log("Using token:", token.substring(0, 20) + "...");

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

		// Set up event listeners
		socketInstance.on("connect", () => {
			console.log("✅ Connected to Notifications WebSocket");
			console.log("Socket ID:", socketInstance.id);
			setIsConnected(true);
			// Auto-subscribe to notifications on connect
			socketInstance.emit("subscribe_notifications");
			console.log("📡 Sent subscribe_notifications event");
		});

		socketInstance.on("disconnect", (reason) => {
			console.log("❌ Disconnected from Notifications WebSocket:", reason);
			setIsConnected(false);
		});

		socketInstance.on("connect_error", (error) => {
			console.error("🚨 Notifications WebSocket connection error:", error);
			console.error("Error details:", {
				message: error.message,
				description: (error as any).description || "N/A",
				context: (error as any).context || "N/A",
				type: (error as any).type || "N/A",
			});
			setIsConnected(false);
		});

		// Listen for subscription confirmation
		socketInstance.on("subscription_confirmed", (data) => {
			console.log("✅ Subscription confirmed:", data);
		});

		// Listen for new notifications
		socketInstance.on("new_notification", (notification: Notification) => {
			console.log("🔔 Received new notification:", notification);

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
				console.log("📝 Received notification update:", updatedNotification);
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
			console.log("🧹 Cleaning up WebSocket connection");
			socketInstance.disconnect();
			setSocket(null);
			setIsConnected(false);
		};
	}, [token, toast]);

	// Function to subscribe to notifications
	const subscribeToNotifications = () => {
		if (socket && isConnected) {
			console.log("📡 Manually subscribing to notifications");
			socket.emit("subscribe_notifications");
		} else {
			console.warn("Cannot subscribe - socket not connected");
		}
	};

	// Function to unsubscribe from notifications
	const unsubscribeFromNotifications = () => {
		if (socket && isConnected) {
			console.log("📡 Unsubscribing from notifications");
			socket.emit("unsubscribe_notifications");
		}
	};

	// Function to mark notification as read
	const markAsRead = async (notificationId: string) => {
		try {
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
				// Update local state
				setNotifications((prev) =>
					prev.map((notif) =>
						notif.id === notificationId ? { ...notif, isRead: true } : notif
					)
				);
				setUnreadCount((prev) => Math.max(0, prev - 1));
			} else {
				console.error("Failed to mark notification as read:", response.status);
			}
		} catch (error) {
			console.error("Error marking notification as read:", error);
		}
	};

	// Function to mark all notifications as read
	const markAllAsRead = async () => {
		try {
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
				// Update local state
				setNotifications((prev) =>
					prev.map((notif) => ({ ...notif, isRead: true }))
				);
				setUnreadCount(0);
			} else {
				console.error(
					"Failed to mark all notifications as read:",
					response.status
				);
			}
		} catch (error) {
			console.error("Error marking all notifications as read:", error);
		}
	};

	// Load initial notifications when connected
	useEffect(() => {
		if (token && isConnected) {
			const loadNotifications = async () => {
				try {
					console.log("📥 Loading initial notifications...");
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
						console.log("✅ Loaded notifications:", responseData);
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
							`📊 Found ${notificationsArray.length} notifications, ${unread} unread`
						);
					} else {
						console.error(
							"❌ Failed to load notifications:",
							response.status,
							response.statusText
						);
					}
				} catch (error) {
					console.error("❌ Error loading notifications:", error);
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
