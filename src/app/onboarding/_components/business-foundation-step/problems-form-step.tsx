import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { ProblemsSolved, problemOptions } from "./business-foundation-types";

interface ProblemsFormStepProps {
	formData: ProblemsSolved;
	onProblemsChange: (
		field: keyof ProblemsSolved,
		value: string | string[]
	) => void;
	onAddProblem: (problem: string) => void;
	onRemoveProblem: (problem: string) => void;
}

const ProblemsFormStep: React.FC<ProblemsFormStepProps> = ({
	formData,
	onProblemsChange,
	onAddProblem,
	onRemoveProblem,
}) => {
	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{/* Selected Problems */}
			{formData.selectedProblems.length > 0 && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Selected Problems ({formData.selectedProblems.length})
					</label>
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.selectedProblems.map((problem) => (
							<Badge
								key={problem}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => onRemoveProblem(problem)}
							>
								{problem}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				</div>
			)}

			{/* Available Problems */}
			<div className="space-y-3">
				<label className="text-sm font-medium text-foreground">
					Common Problems (Select 2-4 that best apply)
				</label>
				<div className="max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{problemOptions
							.filter((problem) => !formData.selectedProblems.includes(problem))
							.map((problem) => (
								<button
									key={problem}
									type="button"
									onClick={() => onAddProblem(problem)}
									className="text-xs p-3 text-left border rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
									disabled={formData.selectedProblems.length >= 4}
								>
									{problem}
								</button>
							))}
					</div>
				</div>
			</div>

			{/* Additional Details */}
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Problem Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onProblemsChange("additionalDetails", e.target.value)
					}
					placeholder="Describe any specific problems not listed above or provide more context..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default ProblemsFormStep;
