"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
	Send,
	MessageSquare,
	Archive,
	ArchiveRestore,
	Loader2,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Message } from "../types";
import { ClipLoader } from "react-spinners";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { StatusDropdown } from "../../contacts/_components/status-dropdown";
import { ContactStatus } from "@/interfaces/contact";

interface ChatInterfaceProps {
	messages: Message[];
	onSendMessage: (message: string) => void;
	submitterName: string | undefined;
	submitterEmail: string | undefined;
	isSending?: boolean;
	isLoadingMessages?: boolean;
	onArchive?: () => void;
	isArchived?: boolean;
	isArchiving?: boolean;
	contact?: {
		id: string;
		status?: ContactStatus;
	} | null;
	onStatusChange?: (status: ContactStatus | null) => void;
	showArchiveButton?: boolean;
}

export function ChatInterface({
	messages,
	onSendMessage,
	submitterName,
	submitterEmail,
	isSending = false,
	isLoadingMessages = false,
	onArchive,
	isArchived = false,
	isArchiving = false,
	contact = null,
	onStatusChange,
	showArchiveButton = true,
}: ChatInterfaceProps) {
	const [newMessage, setNewMessage] = useState("");
	const [isAlertOpen, setIsAlertOpen] = useState(false);

	const handleSendMessage = () => {
		if (newMessage.trim() && !isSending) {
			onSendMessage(newMessage);
			setNewMessage("");
		}
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSendMessage();
		}
	};

	const handleArchiveAction = () => {
		if (onArchive) {
			onArchive();
			setIsAlertOpen(false);
		}
	};

	return (
		<Card className="flex h-full w-full flex-col">
			<div className="border-b p-4">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<Avatar className="h-8 w-8">
							<AvatarFallback>{submitterName?.slice(0, 2)}</AvatarFallback>
						</Avatar>
						<div>
							<h2 className="font-semibold">{submitterName}</h2>
							{submitterEmail && (
								<p className="text-sm text-muted-foreground">
									{submitterEmail}
								</p>
							)}
						</div>
					</div>
					<div className="flex items-center gap-2">
						{contact?.id && (
							<StatusDropdown
								contactId={contact.id}
								currentStatus={contact.status}
								onStatusChange={onStatusChange}
							/>
						)}
						{onArchive && showArchiveButton && (
							<AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
								<AlertDialogTrigger asChild>
									<Button
										variant="outline"
										size="sm"
										className="flex items-center"
										disabled={isArchiving}
									>
										{isArchiving ? (
											<>
												<Loader2 className="h-4 w-4 mr-2 animate-spin" />
												<span>
													{isArchived ? "Unarchiving..." : "Archiving..."}
												</span>
											</>
										) : isArchived ? (
											<>
												<ArchiveRestore className="h-4 w-4 mr-2" />
												<span>Unarchive</span>
											</>
										) : (
											<>
												<Archive className="h-4 w-4 mr-2" />
												<span>Archive</span>
											</>
										)}
									</Button>
								</AlertDialogTrigger>
								<AlertDialogContent>
									<AlertDialogHeader>
										<AlertDialogTitle>
											{isArchived
												? "Unarchive Conversation"
												: "Archive Conversation"}
										</AlertDialogTitle>
										<AlertDialogDescription>
											{isArchived
												? "Are you sure you want to unarchive this conversation? It will be moved back to your active conversations list."
												: "Are you sure you want to archive this conversation? It will be removed from your active conversations list."}
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>Cancel</AlertDialogCancel>
										<AlertDialogAction onClick={handleArchiveAction}>
											{isArchived ? "Unarchive" : "Archive"}
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>
						)}
					</div>
				</div>
			</div>
			<div className="flex-1 overflow-y-auto p-4">
				{isLoadingMessages ? (
					<div className="flex h-full items-center justify-center">
						<ClipLoader size={30} color="hsl(var(--primary))" />
					</div>
				) : messages.length > 0 ? (
					<div className="space-y-4">
						{messages
							.slice()
							.sort((a, b) => {
								const timeA = new Date(a.sentAt).valueOf();
								const timeB = new Date(b.sentAt).valueOf();
								return timeA - timeB;
							})
							.map((message) => (
								<div
									key={message.id}
									className={`flex items-end gap-2 ${
										message.direction === "outbound"
											? "justify-end"
											: "justify-start"
									}`}
								>
									<div
										className={`max-w-[70%] rounded-lg p-3 ${
											message.direction === "outbound"
												? "bg-primary text-primary-foreground"
												: "bg-muted"
										}`}
									>
										<p className="text-sm">{message.content}</p>
										<p className="mt-1 text-xs opacity-70">
											{format(parseISO(message.sentAt), "HH:mm")}
										</p>
									</div>
									{message.direction === "outbound" &&
										message.twilioStatus === "sending" && (
											<div className="ml-2">
												<ClipLoader size={12} color="hsl(var(--primary))" />
											</div>
										)}
								</div>
							))}
					</div>
				) : (
					<div className="flex flex-col items-center justify-center h-full py-12">
						<MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
						<h3 className="text-lg font-medium mb-1">No Messages Yet</h3>
						<p className="text-sm text-muted-foreground text-center max-w-xs">
							Send your first message to start the conversation
						</p>
					</div>
				)}
			</div>
			<div className="border-t p-4">
				<div className="flex gap-2">
					<Input
						placeholder="Type your message..."
						value={newMessage}
						onChange={(e) => setNewMessage(e.target.value)}
						onKeyDown={handleKeyPress}
						className="flex-1"
						disabled={isSending}
					/>
					<Button
						onClick={handleSendMessage}
						size="icon"
						disabled={isSending || !newMessage.trim()}
					>
						{isSending ? (
							<ClipLoader size={14} color="hsl(var(--primary-foreground))" />
						) : (
							<Send className="h-4 w-4" />
						)}
					</Button>
				</div>
			</div>
		</Card>
	);
}
