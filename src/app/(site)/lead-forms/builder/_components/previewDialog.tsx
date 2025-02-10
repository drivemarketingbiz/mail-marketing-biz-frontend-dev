import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { ElementPreview } from "./elementPreviews";

interface PreviewDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	elements: any[];
}

export function PreviewDialog({
	open,
	onOpenChange,
	elements,
}: PreviewDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle>Form Preview</DialogTitle>
				</DialogHeader>
				<div className="space-y-6 py-4">
					{elements.map((element) => (
						<ElementPreview key={element.id} element={element} />
					))}
				</div>
			</DialogContent>
		</Dialog>
	);
}
