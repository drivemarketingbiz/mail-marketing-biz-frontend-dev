import { Button } from "@/components/ui/button";
import { SaveIcon } from "lucide-react";
import { UseFormReturn } from "react-hook-form";

interface FormActionsProps {
	form: UseFormReturn<any>;
	isSubmitting: boolean;
	onSaveDraft: () => void;
	isSavingDraft: boolean;
}

export function FormActions({
	form,
	isSubmitting,
	onSaveDraft,
	isSavingDraft,
}: FormActionsProps) {
	return (
		<div className="flex items-center justify-between gap-4 mt-8">
			<Button
				type="button"
				variant="outline"
				onClick={onSaveDraft}
				disabled={isSavingDraft || !form.formState.isDirty}
			>
				{isSavingDraft ? (
					<>
						<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent" />
						Saving...
					</>
				) : (
					<>
						<SaveIcon className="mr-2 h-4 w-4" />
						Save as Draft
					</>
				)}
			</Button>
			<div className="flex items-center gap-4">
				<Button
					type="submit"
					disabled={isSubmitting || !form.formState.isDirty}
					className="min-w-[120px]"
				>
					{isSubmitting ? (
						<>
							<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
							Submitting...
						</>
					) : (
						"Create Campaign"
					)}
				</Button>
			</div>
		</div>
	);
}
