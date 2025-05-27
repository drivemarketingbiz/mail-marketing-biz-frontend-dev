import React from "react";
import { Textarea } from "@/components/ui/textarea";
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
			<div className="space-y-2">
				<div className="grid grid-cols-2 gap-4 mt-2">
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
					<p className="text-xs text-muted-foreground">
						Note: Calls will always cost you more
					</p>
				</div>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Follow-up process (Optional)
				</label>
				<Textarea
					value={formData.followUpProcess}
					onChange={(e) => onActionChange("followUpProcess", e.target.value)}
					placeholder="Briefly describe what happens after customers contact you..."
					className="w-full text-base min-h-[100px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default ActionFormStep;
