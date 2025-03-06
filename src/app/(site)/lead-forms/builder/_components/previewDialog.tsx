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
	showTitle?: boolean;
	description?: string;
}

export function PreviewDialog({
	open,
	onOpenChange,
	elements,
	formName,
	showTitle = true,
	description,
}: PreviewDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				className="sm:max-w-[600px]"
				style={
					{
						"--preview-accent": "var(--theme-primary)",
						"--preview-accent-light": "var(--theme-secondary)",
					} as React.CSSProperties
				}
			>
				<DialogHeader>
					<DialogTitle>Form Preview</DialogTitle>
					{formName && (
						<DialogDescription>Preview of {formName}</DialogDescription>
					)}
				</DialogHeader>
				<div className="space-y-6 py-4">
					{showTitle && formName && (
						<div className="mb-4">
							<h3 className="text-xl font-semibold">{formName}</h3>
							<div className="mt-1 h-1 w-16 bg-[var(--preview-accent)]"></div>
							{description && (
								<p className="mt-2 text-sm text-muted-foreground">
									{description}
								</p>
							)}
						</div>
					)}
					{elements.map((element) => (
						<ElementPreview key={element.id} element={element} />
					))}
					<Button
						className="w-full bg-[var(--preview-accent)] hover:bg-[var(--preview-accent-light)]"
						disabled
					>
						Submit Form
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
