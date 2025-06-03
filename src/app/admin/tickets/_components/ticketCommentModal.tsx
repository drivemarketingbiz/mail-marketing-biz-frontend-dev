"use client";

import React, { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Ticket } from "@/interfaces/ticket";
import { MessageSquare } from "lucide-react";

interface TicketCommentModalProps {
	ticket: Ticket | null;
	isOpen: boolean;
	onClose: () => void;
	onAddComment: (content: string, authorName: string) => void;
	isLoading?: boolean;
}

export default function TicketCommentModal({
	ticket,
	isOpen,
	onClose,
	onAddComment,
	isLoading = false,
}: TicketCommentModalProps) {
	const [content, setContent] = useState("");
	const [authorName, setAuthorName] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (content.trim() && authorName.trim()) {
			onAddComment(content.trim(), authorName.trim());
		}
	};

	const handleClose = () => {
		setContent("");
		setAuthorName("");
		onClose();
	};

	if (!ticket) return null;

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-[525px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<MessageSquare className="h-5 w-5" />
						Add Comment
					</DialogTitle>
					<DialogDescription>
						Add a comment to provide additional information or updates about
						this ticket.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label className="text-sm font-medium">Ticket</Label>
						<div className="p-3 bg-muted rounded-md">
							<p className="font-medium">{ticket.title}</p>
							<p className="text-sm text-muted-foreground mt-1">
								ID: {ticket.id}
							</p>
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="authorName" className="text-sm font-medium">
							Your Name <span className="text-destructive">*</span>
						</Label>
						<Input
							id="authorName"
							value={authorName}
							onChange={(e) => setAuthorName(e.target.value)}
							placeholder="Enter your name"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="content" className="text-sm font-medium">
							Comment <span className="text-destructive">*</span>
						</Label>
						<Textarea
							id="content"
							value={content}
							onChange={(e) => setContent(e.target.value)}
							placeholder="Enter your comment or update..."
							rows={4}
							required
							disabled={isLoading}
						/>
						<p className="text-xs text-muted-foreground">
							This comment will be visible to other administrators and support
							staff.
						</p>
					</div>

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={handleClose}
							disabled={isLoading}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							disabled={!content.trim() || !authorName.trim() || isLoading}
							loading={isLoading}
						>
							{isLoading ? "Adding..." : "Add Comment"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
