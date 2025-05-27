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
	TargetAudience,
	ageRanges,
	interestOptions,
	incomeLevels,
	locationTypes,
	businessTypes,
} from "./business-foundation-types";

interface AudienceFormStepProps {
	formData: TargetAudience;
	onAudienceChange: (
		field: keyof TargetAudience,
		value: string | string[]
	) => void;
	onAddInterest: (interest: string) => void;
	onRemoveInterest: (interest: string) => void;
}

const AudienceFormStep: React.FC<AudienceFormStepProps> = ({
	formData,
	onAudienceChange,
	onAddInterest,
	onRemoveInterest,
}) => {
	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			<div className="grid grid-cols-2 gap-4">
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Age Range
					</label>
					<Select
						value={formData.ageRange}
						onValueChange={(value) => onAudienceChange("ageRange", value)}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Select age range" />
						</SelectTrigger>
						<SelectContent>
							{ageRanges.map((range) => (
								<SelectItem key={range} value={range}>
									{range}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Income Level
					</label>
					<Select
						value={formData.incomeLevel}
						onValueChange={(value) => onAudienceChange("incomeLevel", value)}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Select income range" />
						</SelectTrigger>
						<SelectContent>
							{incomeLevels.map((level) => (
								<SelectItem key={level} value={level}>
									{level}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Geographic Scope
					</label>
					<Select
						value={formData.location}
						onValueChange={(value) => onAudienceChange("location", value)}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Select target location" />
						</SelectTrigger>
						<SelectContent>
							{locationTypes.map((location) => (
								<SelectItem key={location} value={location}>
									{location}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Business/Professional Type
					</label>
					<Select
						value={formData.businessType}
						onValueChange={(value) => onAudienceChange("businessType", value)}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Select business type" />
						</SelectTrigger>
						<SelectContent>
							{businessTypes.map((type) => (
								<SelectItem key={type} value={type}>
									{type}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			</div>

			<div className="space-y-3">
				<label className="text-sm font-medium text-foreground">
					Primary Interests (Select 3-5)
				</label>

				{formData.interests.length > 0 && (
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.interests.map((interest) => (
							<Badge
								key={interest}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => onRemoveInterest(interest)}
							>
								{interest}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				)}

				<div className="max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
					<div className="grid grid-cols-2 md:grid-cols-3 gap-2">
						{interestOptions
							.filter((interest) => !formData.interests.includes(interest))
							.map((interest) => (
								<button
									key={interest}
									type="button"
									onClick={() => onAddInterest(interest)}
									className="text-xs p-2 text-left border rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
									disabled={formData.interests.length >= 5}
								>
									{interest}
								</button>
							))}
					</div>
				</div>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onAudienceChange("additionalDetails", e.target.value)
					}
					placeholder="Any other specific details about your target audience..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default AudienceFormStep;
