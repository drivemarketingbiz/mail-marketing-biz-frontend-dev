"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	DropdownMenuSeparator,
	DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	useNotifications,
	Notification,
} from "@/providers/notificationsProvider";
import { format, formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

const NotificationsBell = () => {
	const { notifications, unreadCount, markAsRead, markAllAsRead } =
		useNotifications();
	const [isOpen, setIsOpen] = useState(false);

	// Ensure notifications is always an array
	const notificationsArray = Array.isArray(notifications) ? notifications : [];

	const handleNotificationClick = (notification: Notification) => {
		if (!notification.isRead) {
			markAsRead(notification.id);
		}
		setIsOpen(false);
	};

	const handleMarkAllAsRead = () => {
		markAllAsRead();
	};

	const getNotificationIcon = (type: string) => {
		switch (type) {
			case "user_signed_in":
				return "👋";
			default:
				return "🔔";
		}
	};

	return (
		<DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="icon" className="relative">
					<Bell className="h-4 w-4" />
					{unreadCount > 0 && (
						<Badge
							variant="destructive"
							className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
						>
							{unreadCount > 99 ? "99+" : unreadCount}
						</Badge>
					)}
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-80 max-h-96" sideOffset={8}>
				<div className="flex items-center justify-between px-3 py-2">
					<DropdownMenuLabel className="p-0 font-semibold">
						Notifications
					</DropdownMenuLabel>
					{unreadCount > 0 && (
						<Button
							variant="ghost"
							size="sm"
							className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground"
							onClick={handleMarkAllAsRead}
						>
							Mark all read
						</Button>
					)}
				</div>
				<DropdownMenuSeparator />

				{notificationsArray.length === 0 ? (
					<div className="flex flex-col items-center justify-center py-8 text-center">
						<Bell className="h-8 w-8 text-muted-foreground mb-2" />
						<p className="text-sm text-muted-foreground">
							No notifications yet
						</p>
						<p className="text-xs text-muted-foreground">
							You'll see notifications here when they arrive
						</p>
					</div>
				) : (
					<ScrollArea className="max-h-64">
						{notificationsArray.slice(0, 10).map((notification) => (
							<DropdownMenuItem
								key={notification.id}
								className={cn(
									"flex flex-col items-start p-3 space-y-1 cursor-pointer hover:bg-muted/50",
									!notification.isRead && "bg-blue-50 dark:bg-blue-950/20"
								)}
								onClick={() => handleNotificationClick(notification)}
							>
								<div className="flex items-start gap-3 w-full">
									<div className="flex-shrink-0 text-lg">
										{getNotificationIcon(notification.type)}
									</div>
									<div className="flex-1 min-w-0">
										<div className="flex items-center justify-between gap-2">
											<p
												className={cn(
													"text-sm font-medium truncate",
													!notification.isRead && "font-semibold"
												)}
											>
												{notification.title}
											</p>
											{!notification.isRead && (
												<div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
											)}
										</div>
										<p className="text-xs text-muted-foreground line-clamp-2">
											{notification.message}
										</p>
										<p className="text-xs text-muted-foreground mt-1">
											{formatDistanceToNow(new Date(notification.createdAt), {
												addSuffix: true,
											})}
										</p>
									</div>
								</div>
							</DropdownMenuItem>
						))}
						{notificationsArray.length > 10 && (
							<div className="p-3 text-center">
								<p className="text-xs text-muted-foreground">
									Showing 10 of {notificationsArray.length} notifications
								</p>
							</div>
						)}
					</ScrollArea>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
};

export default NotificationsBell;
