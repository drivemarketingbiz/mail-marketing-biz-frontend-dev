import React from "react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
	IrresistibleIncentive,
	incentiveTypes,
	specificIncentives,
} from "./offers-incentives-types";

interface IncentiveFormStepProps {
	formData: IrresistibleIncentive;
	onIncentiveChange: (
		field: keyof IrresistibleIncentive,
		value: string
	) => void;
}

const IncentiveFormStep: React.FC<IncentiveFormStepProps> = ({
	formData,
	onIncentiveChange,
}) => {
	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Type of Incentive
				</label>
				<Select
					value={formData.incentiveType}
					onValueChange={(value) => onIncentiveChange("incentiveType", value)}
				>
					<SelectTrigger className="w-full h-12">
						<SelectValue placeholder="Select the type of incentive to drive action" />
					</SelectTrigger>
					<SelectContent>
						{incentiveTypes.map((type) => (
							<SelectItem key={type} value={type}>
								{type}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			{formData.incentiveType && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Specific Incentive Details
					</label>
					<Select
						value={formData.incentiveDetails}
						onValueChange={(value) =>
							onIncentiveChange("incentiveDetails", value)
						}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Choose your specific incentive" />
						</SelectTrigger>
						<SelectContent>
							{specificIncentives[
								formData.incentiveType as keyof typeof specificIncentives
							]?.map((incentive) => (
								<SelectItem key={incentive} value={incentive}>
									{incentive}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			)}

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onIncentiveChange("additionalDetails", e.target.value)
					}
					placeholder="Describe any specific details about your incentive, timing, conditions, or how customers can take advantage of it..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			{formData.incentiveType && formData.incentiveDetails && (
				<div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-xl">
					<h4 className="text-sm font-semibold text-foreground mb-2">
						Preview of Your Incentive:
					</h4>
					<p className="text-sm text-muted-foreground">
						<span className="font-medium">{formData.incentiveType}:</span>{" "}
						{formData.incentiveDetails}
						{formData.additionalDetails && (
							<span className="block mt-1 text-xs">
								Additional details: {formData.additionalDetails}
							</span>
						)}
					</p>
				</div>
			)}
		</div>
	);
};

export default IncentiveFormStep;
