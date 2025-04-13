"use client";

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PreviewData {
	subject: string;
	body: string;
	senderName: string;
	fromEmail: string;
}

interface EmailPreviewDialogProps {
	isOpen: boolean;
	onClose: () => void;
	previewData: PreviewData;
	previewVariables?: Record<string, string>;
}

export function EmailPreviewDialog({
	isOpen,
	onClose,
	previewData,
	previewVariables = {
		firstName: "John",
		lastName: "Doe",
		fullName: "John Doe",
		company: "Acme Inc",
		position: "CEO",
		email: "john@example.com",
		call_location: "Conference Room A",
		event_time: "3:00 PM",
		event_date: "June 15, 2023",
	},
}: EmailPreviewDialogProps) {
	const replaceVariables = (content: string) => {
		return content.replace(/{{(\w+)}}/g, (match, variable) => {
			return previewVariables[variable] || match;
		});
	};

	// Process the body to handle all variable formats
	let processedBody = previewData.body;

	// Handle TipTap variable format with data-id attribute
	processedBody = processedBody.replace(
		/<span[^>]*data-type="variable"[^>]*data-id="{{(\w+)}}"[^>]*>.*?<\/span>/g,
		(_, variable) => {
			return previewVariables[variable] || `{{${variable}}}`;
		}
	);

	// Handle TipTap variable format with text content as backup
	processedBody = processedBody.replace(
		/<span[^>]*data-type="variable"[^>]*>⚡\s*(\w+)<\/span>/g,
		(_, variable) => {
			return previewVariables[variable] || `{{${variable}}}`;
		}
	);

	// Handle old variable-tag format
	processedBody = processedBody.replace(
		/<span class="variable-tag"[^>]*>.*?⚡.*?{{(\w+)}}.*?<\/span>/g,
		(_, variable) => {
			return previewVariables[variable] || `{{${variable}}}`;
		}
	);

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-2xl">
				<DialogHeader>
					<DialogTitle>Email Preview</DialogTitle>
				</DialogHeader>
				<div className="space-y-4 py-4">
					<div className="space-y-2">
						<p className="text-sm text-muted-foreground">From</p>
						<p>
							{previewData.senderName} &lt;{previewData.fromEmail}&gt;
						</p>
					</div>
					<div className="space-y-2">
						<p className="text-sm text-muted-foreground">Subject</p>
						<p>{replaceVariables(previewData.subject)}</p>
					</div>
					<div className="space-y-2">
						<p className="text-sm text-muted-foreground">Body</p>
						<ScrollArea className="h-[400px] w-full rounded-md border p-4">
							<div
								className="prose prose-sm max-w-none"
								dangerouslySetInnerHTML={{
									__html: replaceVariables(processedBody),
								}}
							/>
						</ScrollArea>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
