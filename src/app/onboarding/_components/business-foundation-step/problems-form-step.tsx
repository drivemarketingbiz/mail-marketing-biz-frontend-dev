import React, { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, Plus } from "lucide-react";
import { ProblemsSolved } from "./business-foundation-types";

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
	const [customProblem, setCustomProblem] = useState("");
	const [inputError, setInputError] = useState("");

	const handleAddCustomProblem = () => {
		const trimmedProblem = customProblem.trim();

		setInputError("");

		if (!trimmedProblem) {
			setInputError("Please enter a problem description");
			return;
		}

		if (trimmedProblem.length < 3) {
			setInputError("Problem description must be at least 3 characters");
			return;
		}

		if (formData.selectedProblems.includes(trimmedProblem)) {
			setInputError("This problem has already been added");
			return;
		}

		if (formData.selectedProblems.length >= 4) {
			setInputError("Maximum 4 problems allowed");
			return;
		}

		onAddProblem(trimmedProblem);
		setCustomProblem("");
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			e.preventDefault();
			handleAddCustomProblem();
		}
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setCustomProblem(e.target.value);
		if (inputError) {
			setInputError("");
		}
	};

	return (
		<div className="space-y-8 w-full max-w-2xl mx-auto pt-4">
			<div className="space-y-3">
				<div className="flex gap-3">
					<div className="flex-1 space-y-1">
						<Input
							value={customProblem}
							onChange={handleInputChange}
							onKeyPress={handleKeyPress}
							placeholder="e.g., Struggling to generate qualified leads consistently"
							className={`text-base ${
								inputError ? "border-destructive focus:border-destructive" : ""
							}`}
							disabled={formData.selectedProblems.length >= 4}
						/>
						{inputError && (
							<p className="text-xs text-destructive mt-1">{inputError}</p>
						)}
					</div>
					<Button
						onClick={handleAddCustomProblem}
						disabled={
							!customProblem.trim() || formData.selectedProblems.length >= 4
						}
						size="lg"
						icon={<Plus className="w-4 h-4" />}
					>
						Add
					</Button>
				</div>

				<div className="flex items-center justify-between text-xs">
					<span className="text-muted-foreground">
						Press Enter to add quickly
					</span>
					<span
						className={`${
							formData.selectedProblems.length >= 2
								? "text-green-600"
								: "text-muted-foreground"
						}`}
					>
						{formData.selectedProblems.length}/4 problems added
					</span>
				</div>
			</div>

			{formData.selectedProblems.length > 0 && (
				<div className="space-y-4">
					<label className="text-sm font-medium text-foreground">
						Your Selected Problems
					</label>
					<div className="space-y-2">
						{formData.selectedProblems.map((problem, index) => (
							<div
								key={problem}
								className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-lg group hover:bg-primary/10 transition-colors"
							>
								<div className="flex items-center gap-3">
									<span className="flex items-center justify-center w-6 h-6 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
										{index + 1}
									</span>
									<span className="text-sm font-medium text-foreground">
										{problem}
									</span>
								</div>
								<Button
									onClick={() => onRemoveProblem(problem)}
									variant="ghost"
									size="sm"
									className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0 hover:bg-destructive hover:text-destructive-foreground"
								>
									<X className="w-4 h-4" />
								</Button>
							</div>
						))}
					</div>
				</div>
			)}

			<div className="space-y-3">
				<label className="text-sm font-medium text-foreground">
					Additional Context (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onProblemsChange("additionalDetails", e.target.value)
					}
					placeholder="Provide more details about these problems, their impact, or how they specifically affect your customers..."
					className="w-full text-base min-h-[100px] resize-none px-4 py-3 rounded-lg border-muted-foreground/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
				<p className="text-xs text-muted-foreground">
					This helps us better understand the context and severity of these
					problems
				</p>
			</div>
		</div>
	);
};

export default ProblemsFormStep;
