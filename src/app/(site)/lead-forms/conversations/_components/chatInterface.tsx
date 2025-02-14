"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Message {
	id: number;
	sender: "prospect" | "agent";
	message: string;
	timestamp: Date;
}

interface ChatInterfaceProps {
	messages: ReadonlyArray<Message>;
	onSendMessage: (message: string) => void;
	prospectName: string;
	prospectAvatar?: string;
}

export function ChatInterface({
	messages,
	onSendMessage,
	prospectName,
	prospectAvatar,
}: ChatInterfaceProps) {
	const [newMessage, setNewMessage] = useState("");

	const handleSendMessage = () => {
		if (newMessage.trim()) {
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
						<AvatarImage src={prospectAvatar} />
						<AvatarFallback>
							{prospectName.slice(0, 2).toUpperCase()}
						</AvatarFallback>
					</Avatar>
					<div>
						<h2 className="font-semibold">{prospectName}</h2>
						<p className="text-sm text-muted-foreground">Active now</p>
					</div>
				</div>
			</div>
			<div className="flex-1 overflow-y-auto p-4">
				<div className="space-y-4">
					{messages.map((message) => (
						<div
							key={message.id}
							className={`flex items-end gap-2 ${
								message.sender === "agent" ? "justify-end" : "justify-start"
							}`}
						>
							{message.sender === "prospect" && (
								<Avatar className="h-6 w-6">
									<AvatarImage src={prospectAvatar} />
									<AvatarFallback>
										{prospectName.slice(0, 2).toUpperCase()}
									</AvatarFallback>
								</Avatar>
							)}
							<div
								className={`max-w-[70%] rounded-lg p-3 ${
									message.sender === "agent"
										? "bg-primary text-primary-foreground"
										: "bg-muted"
								}`}
							>
								<p className="text-sm">{message.message}</p>
								<p className="mt-1 text-xs opacity-70">
									{format(message.timestamp, "HH:mm")}
								</p>
							</div>
						</div>
					))}
				</div>
			</div>
			<div className="border-t p-4">
				<div className="flex gap-2">
					<Input
						placeholder="Type your message..."
						value={newMessage}
						onChange={(e) => setNewMessage(e.target.value)}
						onKeyDown={handleKeyPress}
						className="flex-1"
					/>
					<Button onClick={handleSendMessage} size="icon">
						<Send className="h-4 w-4" />
					</Button>
				</div>
			</div>
		</Card>
	);
}
