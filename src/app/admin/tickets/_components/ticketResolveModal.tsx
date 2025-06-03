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
import { CheckCircle } from "lucide-react";

interface TicketResolveModalProps {
	ticket: Ticket | null;
	isOpen: boolean;
	onClose: () => void;
	onResolve: (resolvedBy: string, notes?: string) => void;
	isLoading?: boolean;
}

export default function TicketResolveModal({
	ticket,
	isOpen,
	onClose,
	onResolve,
	isLoading = false,
}: TicketResolveModalProps) {
	const [resolvedBy, setResolvedBy] = useState("");
	const [notes, setNotes] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (resolvedBy.trim()) {
			onResolve(resolvedBy.trim(), notes.trim() || undefined);
		}
	};

	const handleClose = () => {
		setResolvedBy("");
		setNotes("");
		onClose();
	};

	if (!ticket) return null;

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-[525px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<CheckCircle className="h-5 w-5" />
						Resolve Ticket
					</DialogTitle>
					<DialogDescription>
						Mark this ticket as resolved and add resolution notes.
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
						<Label htmlFor="resolvedBy" className="text-sm font-medium">
							Resolved By <span className="text-destructive">*</span>
						</Label>
						<Input
							id="resolvedBy"
							value={resolvedBy}
							onChange={(e) => setResolvedBy(e.target.value)}
							placeholder="Enter your name or admin identifier"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="notes" className="text-sm font-medium">
							Resolution Notes
						</Label>
						<Textarea
							id="notes"
							value={notes}
							onChange={(e) => setNotes(e.target.value)}
							placeholder="Describe how the issue was resolved (optional)"
							rows={4}
							disabled={isLoading}
						/>
						<p className="text-xs text-muted-foreground">
							Provide details about the resolution for future reference.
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
							disabled={!resolvedBy.trim() || isLoading}
							loading={isLoading}
						>
							{isLoading ? "Resolving..." : "Resolve Ticket"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
