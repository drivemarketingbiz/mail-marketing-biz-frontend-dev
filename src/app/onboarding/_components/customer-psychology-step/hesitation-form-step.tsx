import React from "react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import {
	CustomerHesitation,
	commonHesitations,
} from "./customer-psychology-types";

interface HesitationFormStepProps {
	formData: CustomerHesitation;
	onHesitationChange: (
		field: keyof CustomerHesitation,
		value: string | string[]
	) => void;
	onAddHesitation: (hesitation: string) => void;
	onRemoveHesitation: (hesitation: string) => void;
}

const HesitationFormStep: React.FC<HesitationFormStepProps> = ({
	formData,
	onHesitationChange,
	onAddHesitation,
	onRemoveHesitation,
}) => {
	const handleAddHesitation = (hesitation: string) => {
		onAddHesitation(hesitation);
		
		// Auto-select as main hesitation if it's the first one
		if (formData.selectedHesitations.length === 0) {
			onHesitationChange("mainHesitation", hesitation);
		}
	};

	const handleRemoveHesitation = (hesitation: string) => {
		onRemoveHesitation(hesitation);
		
		// If removing the main hesitation, auto-select the first remaining one
		if (formData.mainHesitation === hesitation) {
			const remainingHesitations = formData.selectedHesitations.filter(h => h !== hesitation);
			if (remainingHesitations.length > 0) {
				onHesitationChange("mainHesitation", remainingHesitations[0]);
			} else {
				onHesitationChange("mainHesitation", "");
			}
		}
	};

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			<div className="space-y-3">
				<label className="text-sm font-medium text-foreground">
					Common Customer Hesitations (Select all that apply)
				</label>

				{formData.selectedHesitations.length > 0 && (
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.selectedHesitations.map((hesitation) => (
							<Badge
								key={hesitation}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => handleRemoveHesitation(hesitation)}
							>
								{hesitation}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				)}

				<div className="max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{commonHesitations
							.filter(
								(hesitation) =>
									!formData.selectedHesitations.includes(hesitation)
							)
							.map((hesitation) => (
								<button
									key={hesitation}
									type="button"
									onClick={() => handleAddHesitation(hesitation)}
									className="text-sm p-3 text-left border rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
								>
									{hesitation}
								</button>
							))}
					</div>
				</div>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					What's the #1 biggest hesitation? *
				</label>
				<Select
					value={formData.mainHesitation}
					onValueChange={(value) => onHesitationChange("mainHesitation", value)}
				>
					<SelectTrigger className="w-full h-12">
						<SelectValue placeholder="Select the main hesitation" />
					</SelectTrigger>
					<SelectContent>
						{formData.selectedHesitations.length > 0
							? formData.selectedHesitations.map((hesitation) => (
									<SelectItem key={hesitation} value={hesitation}>
										{hesitation}
									</SelectItem>
							  ))
							: commonHesitations.map((hesitation) => (
									<SelectItem key={hesitation} value={hesitation}>
										{hesitation}
									</SelectItem>
							  ))}
					</SelectContent>
				</Select>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					How do you address this hesitation? *
				</label>
				<Textarea
					value={formData.howYouAddress}
					onChange={(e) => onHesitationChange("howYouAddress", e.target.value)}
					placeholder="Describe how you overcome this objection, what you say to reassure customers, or what proof you provide..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onHesitationChange("additionalDetails", e.target.value)
					}
					placeholder="Any other customer hesitations or objection-handling strategies you'd like to mention..."
					className="w-full text-base min-h-[100px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default HesitationFormStep;
