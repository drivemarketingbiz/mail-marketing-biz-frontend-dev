import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CreateWebhookDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (data: { description: string }) => void;
	isSubmitting: boolean;
}

export default function CreateWebhookDialog({
	isOpen,
	onClose,
	onSubmit,
	isSubmitting,
}: CreateWebhookDialogProps) {
	const [description, setDescription] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		onSubmit({ description });
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Create New Webhook</DialogTitle>
					<DialogDescription>
						Add a new webhook endpoint to receive contact data in real-time.
					</DialogDescription>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="description">Description</Label>
						<Input
							id="description"
							placeholder="e.g., Production API endpoint"
							value={description}
							onChange={(e) => setDescription(e.target.value)}
						/>
					</div>
					<div className="flex justify-end gap-2">
						<Button variant="outline" onClick={onClose} type="button">
							Cancel
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? "Creating..." : "Create Webhook"}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
