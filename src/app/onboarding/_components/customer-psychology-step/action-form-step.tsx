import React from "react";
import { CustomerAction } from "./customer-psychology-types";
import { Check } from "lucide-react";

interface ActionFormStepProps {
	formData: CustomerAction;
	onActionChange: (field: keyof CustomerAction, value: string) => void;
}

const ActionFormStep: React.FC<ActionFormStepProps> = ({
	formData,
	onActionChange,
}) => {
	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			<div className="space-y-4">
				<div className="grid grid-cols-2 gap-4">
					<div
						className={`border rounded-lg p-5 cursor-pointer transition-all ${
							formData.preferredAction === "Fill out a simple form"
								? "border-primary bg-primary/5 ring-2 ring-primary/20"
								: "border-border hover:border-primary/30 hover:bg-muted/20"
						}`}
						onClick={() =>
							onActionChange("preferredAction", "Fill out a simple form")
						}
					>
						<div className="flex justify-between items-start mb-3">
							<div className="text-lg font-medium">Simple Form</div>
							{formData.preferredAction === "Fill out a simple form" && (
								<div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
									<Check className="w-3 h-3 text-white" />
								</div>
							)}
						</div>
						<p className="text-sm text-muted-foreground">
							Quick, efficient, and scales easily
						</p>
					</div>

					<div
						className={`border rounded-lg p-5 cursor-pointer transition-all ${
							formData.preferredAction === "Schedule a discovery call"
								? "border-primary bg-primary/5 ring-2 ring-primary/20"
								: "border-border hover:border-primary/30 hover:bg-muted/20"
						}`}
						onClick={() =>
							onActionChange("preferredAction", "Schedule a discovery call")
						}
					>
						<div className="flex justify-between items-start mb-3">
							<div className="text-lg font-medium">Discovery Call</div>
							{formData.preferredAction === "Schedule a discovery call" && (
								<div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
									<Check className="w-3 h-3 text-white" />
								</div>
							)}
						</div>
						<p className="text-sm text-muted-foreground">
							Personal touch, better for high-ticket items
						</p>
					</div>
				</div>

				<p className="text-xs text-muted-foreground text-center">
					Note: Scheduled calls cost 3-5x more than forms
				</p>
			</div>
		</div>
	);
};

export default ActionFormStep;
