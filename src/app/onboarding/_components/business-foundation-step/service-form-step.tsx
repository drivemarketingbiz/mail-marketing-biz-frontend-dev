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
	ServiceOffering,
	serviceCategories,
	specificServices,
} from "./business-foundation-types";

interface ServiceFormStepProps {
	formData: ServiceOffering;
	onServiceChange: (field: keyof ServiceOffering, value: string) => void;
}

const ServiceFormStep: React.FC<ServiceFormStepProps> = ({
	formData,
	onServiceChange,
}) => {
	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{/* Service Category */}
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Service Category
				</label>
				<Select
					value={formData.serviceCategory}
					onValueChange={(value) => onServiceChange("serviceCategory", value)}
				>
					<SelectTrigger className="w-full h-12">
						<SelectValue placeholder="Select your service category" />
					</SelectTrigger>
					<SelectContent>
						{serviceCategories.map((category) => (
							<SelectItem key={category} value={category}>
								{category}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			{/* Specific Service */}
			{formData.serviceCategory && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Specific Service
					</label>
					<Select
						value={formData.specificService}
						onValueChange={(value) => onServiceChange("specificService", value)}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Select your specific service" />
						</SelectTrigger>
						<SelectContent>
							{specificServices[
								formData.serviceCategory as keyof typeof specificServices
							]?.map((service) => (
								<SelectItem key={service} value={service}>
									{service}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			)}

			{/* Additional Details */}
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Service Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) => onServiceChange("additionalDetails", e.target.value)}
					placeholder="Describe any specific details about your service, pricing, or unique value proposition..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default ServiceFormStep;
