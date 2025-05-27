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
	FreeValueOffer,
	freeValueOfferTypes,
	specificFreeValueOffers,
} from "./offers-incentives-types";

interface FreeValueFormStepProps {
	formData: FreeValueOffer;
	onFreeValueChange: (field: keyof FreeValueOffer, value: string) => void;
}

const FreeValueFormStep: React.FC<FreeValueFormStepProps> = ({
	formData,
	onFreeValueChange,
}) => {
	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Type of Free Value Offer
				</label>
				<Select
					value={formData.offerType}
					onValueChange={(value) => onFreeValueChange("offerType", value)}
				>
					<SelectTrigger className="w-full h-12">
						<SelectValue placeholder="Select the type of free value you want to offer" />
					</SelectTrigger>
					<SelectContent>
						{freeValueOfferTypes.map((type) => (
							<SelectItem key={type} value={type}>
								{type}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			{formData.offerType && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Specific Offer Details
					</label>
					<Select
						value={formData.offerDetails}
						onValueChange={(value) => onFreeValueChange("offerDetails", value)}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Choose your specific free value offer" />
						</SelectTrigger>
						<SelectContent>
							{specificFreeValueOffers[
								formData.offerType as keyof typeof specificFreeValueOffers
							]?.map((offer) => (
								<SelectItem key={offer} value={offer}>
									{offer}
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
						onFreeValueChange("additionalDetails", e.target.value)
					}
					placeholder="Describe any specific details about your free value offer, terms, conditions, or how customers can claim it..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			{formData.offerType && formData.offerDetails && (
				<div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-xl">
					<h4 className="text-sm font-semibold text-foreground mb-2">
						Preview of Your Free Value Offer:
					</h4>
					<p className="text-sm text-muted-foreground">
						<span className="font-medium">{formData.offerType}:</span>{" "}
						{formData.offerDetails}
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

export default FreeValueFormStep;
