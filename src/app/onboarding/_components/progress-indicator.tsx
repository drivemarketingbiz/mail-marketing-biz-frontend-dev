import React from "react";

interface ProgressIndicatorProps {
	currentStep: number;
	totalSteps: number;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
	currentStep,
	totalSteps,
}) => {
	return (
		<div className="mb-12">
			<div className="flex justify-center items-center space-x-2 mb-6">
				{Array.from({ length: totalSteps }, (_, index) => (
					<div
						key={index}
						className={`h-2 w-8 rounded-full transition-all duration-300 ${
							index <= currentStep ? "bg-primary" : "bg-muted"
						}`}
					/>
				))}
			</div>
			<div className="text-center">
				<span className="text-xs text-muted-foreground">
					{currentStep + 1} of {totalSteps}
				</span>
			</div>
		</div>
	);
};

export default ProgressIndicator;
