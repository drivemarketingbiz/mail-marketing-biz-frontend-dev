import { cn } from "@/lib/utils";
import { CheckIcon } from "lucide-react";
import { ReactNode } from "react";

export type Step = {
	id: string;
	name: string;
	description?: string;
	isCompleted?: boolean;
	isCurrent?: boolean;
};

interface StepperProps {
	steps: Step[];
	currentStep: number;
	onStepClick?: (stepIndex: number) => void;
	children?: ReactNode;
}

export function Stepper({
	steps,
	currentStep,
	onStepClick,
	children,
}: StepperProps) {
	return (
		<div className="flex flex-col md:flex-row gap-6">
			<div className="w-full md:w-64 shrink-0">
				<nav aria-label="Progress">
					<ol role="list" className="overflow-hidden">
						{steps.map((step, index) => (
							<li
								key={step.id}
								className={index !== steps.length - 1 ? "pb-6" : ""}
							>
								<div className="relative flex items-start group">
									{index !== steps.length - 1 && (
										<div
											className={cn(
												"absolute left-4 top-8 -ml-px mt-0.5 h-full w-0.5",
												step.isCompleted ? "bg-primary" : "bg-border"
											)}
											aria-hidden="true"
										/>
									)}
									<div
										className={cn(
											"flex h-8 items-center",
											onStepClick && index <= currentStep
												? "cursor-pointer"
												: ""
										)}
										onClick={() =>
											onStepClick && index <= currentStep && onStepClick(index)
										}
									>
										<span
											className={cn(
												"flex h-8 w-8 items-center justify-center rounded-full",
												step.isCompleted
													? "bg-primary text-primary-foreground"
													: index === currentStep
													? "border-2 border-primary bg-background text-primary"
													: "border-2 border-border bg-background text-muted-foreground"
											)}
										>
											{step.isCompleted ? (
												<CheckIcon className="h-5 w-5" aria-hidden="true" />
											) : (
												<span>{index + 1}</span>
											)}
										</span>
										<span className="ml-3 text-sm font-medium">
											{step.name}
										</span>
									</div>
								</div>
								{step.description && (
									<div className="ml-11 mt-1">
										<p className="text-xs text-muted-foreground">
											{step.description}
										</p>
									</div>
								)}
							</li>
						))}
					</ol>
				</nav>
			</div>
			<div className="flex-1 min-w-0">{children}</div>
		</div>
	);
}
