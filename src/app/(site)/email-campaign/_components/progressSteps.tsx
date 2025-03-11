import { cn } from "@/lib/utils";
import { CheckIcon } from "lucide-react";
import React from "react";

export type StepStatus = "pending" | "in_progress" | "completed";

export interface ProgressStep {
	id: string;
	label: string;
	description: string;
	status: StepStatus;
}

interface ProgressStepsProps {
	steps: ProgressStep[];
}

export function ProgressSteps({ steps }: ProgressStepsProps) {
	return (
		<div className="w-full flex items-center justify-between mb-8">
			<div className="flex-1 flex items-center">
				{steps.map((step, index) => (
					<React.Fragment key={step.id}>
						<div className="flex items-center">
							<div
								className={cn(
									"w-8 h-8 rounded-full flex items-center justify-center transition-colors",
									step.status === "completed" && "bg-primary text-white",
									step.status === "in_progress" &&
										"bg-primary/20 text-primary border-2 border-primary",
									step.status === "pending" && "bg-muted text-muted-foreground"
								)}
							>
								{step.status === "completed" ? (
									<CheckIcon className="h-4 w-4" />
								) : (
									index + 1
								)}
							</div>
							<div className="ml-3">
								<p className="font-medium">{step.label}</p>
								<p className="text-sm text-muted-foreground">
									{step.description}
								</p>
							</div>
						</div>
						{index < steps.length - 1 && (
							<div
								className={cn(
									"flex-1 mx-4 h-0.5",
									steps[index + 1].status !== "pending"
										? "bg-primary"
										: "bg-border"
								)}
							/>
						)}
					</React.Fragment>
				))}
			</div>
		</div>
	);
}
