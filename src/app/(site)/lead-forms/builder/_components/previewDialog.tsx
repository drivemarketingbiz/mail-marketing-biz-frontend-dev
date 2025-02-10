import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "@/components/ui/dialog";
import { ElementPreview } from "./elementPreviews";
import { Button } from "@/components/ui/button";

interface PreviewDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	elements: any[];
	formName?: string;
}

export function PreviewDialog({
	open,
	onOpenChange,
	elements,
	formName,
}: PreviewDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle>Form Preview</DialogTitle>
					{formName && (
						<DialogDescription>Preview of {formName}</DialogDescription>
					)}
				</DialogHeader>
				<div className="space-y-6 py-4">
					{elements.map((element) => (
						<ElementPreview key={element.id} element={element} />
					))}
					<Button className="w-full" disabled>
						Submit Form
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
