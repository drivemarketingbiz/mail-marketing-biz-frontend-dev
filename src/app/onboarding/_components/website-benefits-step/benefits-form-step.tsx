import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X, Star } from "lucide-react";
import { ServiceBenefits, commonBenefits } from "./website-benefits-types";

interface BenefitsFormStepProps {
	formData: ServiceBenefits;
	onBenefitsChange: (
		field: keyof ServiceBenefits,
		value: string | string[]
	) => void;
	onAddBenefit: (benefit: string) => void;
	onRemoveBenefit: (benefit: string) => void;
}

const BenefitsFormStep: React.FC<BenefitsFormStepProps> = ({
	formData,
	onBenefitsChange,
	onAddBenefit,
	onRemoveBenefit,
}) => {
	const [customBenefit, setCustomBenefit] = useState("");

	const handleAddCustomBenefit = () => {
		if (customBenefit.trim() && formData.benefits.length < 3) {
			onAddBenefit(customBenefit.trim());
			setCustomBenefit("");
		}
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (
			e.key === "Enter" &&
			customBenefit.trim() &&
			formData.benefits.length < 3
		) {
			e.preventDefault();
			handleAddCustomBenefit();
		}
	};

	const availableBenefits = commonBenefits.filter(
		(benefit) => !formData.benefits.includes(benefit)
	);

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{/* Selected Benefits */}
			{formData.benefits.length > 0 && (
				<div className="space-y-3">
					<div className="flex items-center gap-2">
						<Star className="w-4 h-4 text-primary" />
						<label className="text-sm font-medium text-foreground">
							Selected Benefits ({formData.benefits.length}/3)
						</label>
					</div>
					<div className="flex flex-wrap gap-2">
						{formData.benefits.map((benefit, index) => (
							<div
								key={benefit}
								className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-2 rounded-lg border border-primary/20"
							>
								<span className="text-sm font-medium">{index + 1}.</span>
								<span className="text-sm">{benefit}</span>
								<Button
									variant="ghost"
									size="sm"
									onClick={() => onRemoveBenefit(benefit)}
									className="h-auto p-1 hover:bg-primary/20"
								>
									<X className="w-3 h-3" />
								</Button>
							</div>
						))}
					</div>
				</div>
			)}

			{/* Add Custom Benefit */}
			{formData.benefits.length < 3 && (
				<div className="space-y-3">
					<label className="text-sm font-medium text-foreground">
						Add your own benefit
					</label>
					<div className="flex gap-2">
						<Input
							value={customBenefit}
							onChange={(e) => setCustomBenefit(e.target.value)}
							onKeyPress={handleKeyPress}
							placeholder="Type a benefit and press Enter"
							className="flex-1 h-12 px-4 rounded-lg border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
						/>
						<Button
							onClick={handleAddCustomBenefit}
							disabled={!customBenefit.trim() || formData.benefits.length >= 3}
							className="h-12 px-4"
						>
							<Plus className="w-4 h-4" />
						</Button>
					</div>
				</div>
			)}

			{/* Common Benefits */}
			{formData.benefits.length < 3 && availableBenefits.length > 0 && (
				<div className="space-y-3">
					<label className="text-sm font-medium text-foreground">
						Or choose from common benefits
					</label>
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
						{availableBenefits.map((benefit) => (
							<Button
								key={benefit}
								variant="outline"
								onClick={() => onAddBenefit(benefit)}
								disabled={formData.benefits.length >= 3}
								className="h-auto p-3 text-left justify-start text-wrap border-dashed border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
							>
								<Plus className="w-4 h-4 mr-2 flex-shrink-0" />
								<span className="text-sm leading-relaxed">{benefit}</span>
							</Button>
						))}
					</div>
				</div>
			)}

			{/* Additional Details */}
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onBenefitsChange("additionalDetails", e.target.value)
					}
					placeholder="Describe any specific details about these benefits, how they help your customers, or what makes them unique..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			{/* Progress Indicator */}
			<div className="text-center">
				<p className="text-sm text-muted-foreground">
					{formData.benefits.length === 0 &&
						"Select your first benefit to get started"}
					{formData.benefits.length === 1 && "Great! Add 2 more benefits"}
					{formData.benefits.length === 2 && "Perfect! Add 1 more benefit"}
					{formData.benefits.length === 3 &&
						"Excellent! You've selected 3 benefits"}
				</p>
			</div>
		</div>
	);
};

export default BenefitsFormStep;
