import React from "react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { FirstStep, excitingFirstSteps } from "./customer-psychology-types";

interface FirstStepFormStepProps {
	formData: FirstStep;
	onFirstStepChange: (field: keyof FirstStep, value: string | string[]) => void;
	onAddStep: (step: string) => void;
	onRemoveStep: (step: string) => void;
}

const FirstStepFormStep: React.FC<FirstStepFormStepProps> = ({
	formData,
	onFirstStepChange,
	onAddStep,
	onRemoveStep,
}) => {
	const handleAddStep = (step: string) => {
		onAddStep(step);

		// Auto-select as main step if it's the first one
		if (formData.selectedSteps.length === 0) {
			onFirstStepChange("mainStep", step);
		}
	};

	const handleRemoveStep = (step: string) => {
		onRemoveStep(step);

		// If removing the main step, auto-select the first remaining one
		if (formData.mainStep === step) {
			const remainingSteps = formData.selectedSteps.filter((s) => s !== step);
			if (remainingSteps.length > 0) {
				onFirstStepChange("mainStep", remainingSteps[0]);
			} else {
				onFirstStepChange("mainStep", "");
			}
		}
	};

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			<div className="space-y-3">
				<label className="text-sm font-medium text-foreground">
					Exciting First Steps (Select all that apply)
				</label>

				{formData.selectedSteps.length > 0 && (
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.selectedSteps.map((step) => (
							<Badge
								key={step}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => handleRemoveStep(step)}
							>
								{step}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				)}

				<div className="max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{excitingFirstSteps
							.filter((step) => !formData.selectedSteps.includes(step))
							.map((step) => (
								<button
									key={step}
									type="button"
									onClick={() => handleAddStep(step)}
									className="text-sm p-3 text-left border rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
								>
									{step}
								</button>
							))}
					</div>
				</div>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					What's the #1 most exciting or easiest first step? *
				</label>
				<Select
					value={formData.mainStep}
					onValueChange={(value) => onFirstStepChange("mainStep", value)}
				>
					<SelectTrigger className="w-full h-12">
						<SelectValue placeholder="Select the main first step" />
					</SelectTrigger>
					<SelectContent>
						{formData.selectedSteps.length > 0
							? formData.selectedSteps.map((step) => (
									<SelectItem key={step} value={step}>
										{step}
									</SelectItem>
							  ))
							: excitingFirstSteps.map((step) => (
									<SelectItem key={step} value={step}>
										{step}
									</SelectItem>
							  ))}
					</SelectContent>
				</Select>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Why is this step exciting for your customers? *
				</label>
				<Textarea
					value={formData.whyExciting}
					onChange={(e) => onFirstStepChange("whyExciting", e.target.value)}
					placeholder="Explain what makes this first step appealing - do they get instant results, feel supported, see immediate progress, etc..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onFirstStepChange("additionalDetails", e.target.value)
					}
					placeholder="Any other details about the customer journey or onboarding process you'd like to share..."
					className="w-full text-base min-h-[100px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default FirstStepFormStep;
