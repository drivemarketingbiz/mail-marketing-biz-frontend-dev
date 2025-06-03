"use client";

import React, { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Ticket, TicketStatus } from "@/interfaces/ticket";
import { Badge } from "@/components/ui/badge";

interface TicketStatusModalProps {
	ticket: Ticket | null;
	isOpen: boolean;
	onClose: () => void;
	onUpdateStatus: (
		status: TicketStatus,
		updatedBy: string,
		notes?: string
	) => void;
	isLoading: boolean;
}

const statusOptions = [
	{ value: TicketStatus.OPEN, label: "Open", color: "destructive" },
	{ value: TicketStatus.IN_PROGRESS, label: "In Progress", color: "default" },
	{ value: TicketStatus.RESOLVED, label: "Resolved", color: "secondary" },
	{ value: TicketStatus.CLOSED, label: "Closed", color: "outline" },
	{ value: TicketStatus.IGNORED, label: "Ignored", color: "outline" },
];

export default function TicketStatusModal({
	ticket,
	isOpen,
	onClose,
	onUpdateStatus,
	isLoading,
}: TicketStatusModalProps) {
	const [selectedStatus, setSelectedStatus] = useState<TicketStatus | "">("");
	const [updatedBy, setUpdatedBy] = useState("");
	const [notes, setNotes] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (selectedStatus && updatedBy.trim()) {
			onUpdateStatus(
				selectedStatus as TicketStatus,
				updatedBy.trim(),
				notes.trim() || undefined
			);
		}
	};

	const handleClose = () => {
		setSelectedStatus("");
		setUpdatedBy("");
		setNotes("");
		onClose();
	};

	const getCurrentStatusOption = () => {
		return statusOptions.find((option) => option.value === ticket?.status);
	};

	const getStatusBadgeVariant = (color: string) => {
		switch (color) {
			case "destructive":
				return "destructive";
			case "default":
				return "default";
			case "secondary":
				return "secondary";
			case "outline":
				return "outline";
			default:
				return "secondary";
		}
	};

	if (!ticket) return null;

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-[425px]">
				<DialogHeader>
					<DialogTitle>Update Ticket Status</DialogTitle>
					<DialogDescription>
						Change the status of ticket: {ticket.title}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<Label>Current Status</Label>
						<div className="mt-1">
							{getCurrentStatusOption() && (
								<Badge
									variant={getStatusBadgeVariant(
										getCurrentStatusOption()!.color
									)}
									className="capitalize"
								>
									{getCurrentStatusOption()!.label}
								</Badge>
							)}
						</div>
					</div>

					<div>
						<Label htmlFor="status">New Status *</Label>
						<Select
							value={selectedStatus}
							onValueChange={(value) =>
								setSelectedStatus(value as TicketStatus)
							}
						>
							<SelectTrigger className="w-full">
								<SelectValue placeholder="Select new status" />
							</SelectTrigger>
							<SelectContent>
								{statusOptions.map((option) => (
									<SelectItem
										key={option.value}
										value={option.value}
										disabled={option.value === ticket.status}
									>
										<div className="flex items-center gap-2">
											<Badge
												variant={getStatusBadgeVariant(option.color)}
												className="text-xs"
											>
												{option.label}
											</Badge>
											{option.value === ticket.status && (
												<span className="text-xs text-muted-foreground">
													(current)
												</span>
											)}
										</div>
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div>
						<Label htmlFor="updatedBy">Updated By *</Label>
						<input
							id="updatedBy"
							type="text"
							value={updatedBy}
							onChange={(e) => setUpdatedBy(e.target.value)}
							placeholder="Enter your name or ID"
							className="w-full mt-1 px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
							required
						/>
					</div>

					<div>
						<Label htmlFor="notes">Notes (optional)</Label>
						<Textarea
							id="notes"
							value={notes}
							onChange={(e) => setNotes(e.target.value)}
							placeholder="Add any notes about this status change..."
							className="mt-1"
							rows={3}
						/>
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
							disabled={!selectedStatus || !updatedBy.trim() || isLoading}
							className="min-w-[100px]"
						>
							{isLoading ? "Updating..." : "Update Status"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
