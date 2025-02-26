"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, MessageSquare } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Message } from "../types";
import { ClipLoader } from "react-spinners";

interface ChatInterfaceProps {
	messages: Message[];
	onSendMessage: (message: string) => void;
	submitterName: string | undefined;
	submitterEmail: string | undefined;
	isSending?: boolean;
	isLoadingMessages?: boolean;
}

export function ChatInterface({
	messages,
	onSendMessage,
	submitterName,
	submitterEmail,
	isSending = false,
	isLoadingMessages = false,
}: ChatInterfaceProps) {
	const [newMessage, setNewMessage] = useState("");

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

	return (
		<Card className="flex h-full w-full flex-col">
			<div className="border-b p-4">
				<div className="flex items-center gap-2">
					<Avatar className="h-8 w-8">
						<AvatarFallback>{submitterName?.slice(0, 2)}</AvatarFallback>
					</Avatar>
					<div>
						<h2 className="font-semibold">{submitterName}</h2>
						{submitterEmail && (
							<p className="text-sm text-muted-foreground">{submitterEmail}</p>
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
									{message.direction === "inbound" && (
										<Avatar className="h-6 w-6">
											<AvatarFallback>{submitterName}</AvatarFallback>
										</Avatar>
									)}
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
