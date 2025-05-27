import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import {
	TransformationExperience,
	transformationOptions,
} from "./business-foundation-types";

interface TransformationFormStepProps {
	formData: TransformationExperience;
	onTransformationChange: (
		field: keyof TransformationExperience,
		value: string | string[]
	) => void;
	onAddTransformation: (transformation: string) => void;
	onRemoveTransformation: (transformation: string) => void;
}

const TransformationFormStep: React.FC<TransformationFormStepProps> = ({
	formData,
	onTransformationChange,
	onAddTransformation,
	onRemoveTransformation,
}) => {
	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{/* Selected Transformations */}
			{formData.selectedTransformations.length > 0 && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Selected Transformations ({formData.selectedTransformations.length})
					</label>
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.selectedTransformations.map((transformation) => (
							<Badge
								key={transformation}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => onRemoveTransformation(transformation)}
							>
								{transformation}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				</div>
			)}

			{/* Available Transformations */}
			<div className="space-y-3">
				<label className="text-sm font-medium text-foreground">
					Common Transformations (Select 2-3 that best apply)
				</label>
				<div className="max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{transformationOptions
							.filter(
								(transformation) =>
									!formData.selectedTransformations.includes(transformation)
							)
							.map((transformation) => (
								<button
									key={transformation}
									type="button"
									onClick={() => onAddTransformation(transformation)}
									className="text-sm p-3 text-left border rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
									disabled={formData.selectedTransformations.length >= 3}
								>
									{transformation}
								</button>
							))}
					</div>
				</div>
			</div>

			{/* Additional Details */}
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Transformation Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onTransformationChange("additionalDetails", e.target.value)
					}
					placeholder="Describe the specific transformation journey or any unique outcomes your customers experience..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default TransformationFormStep;
