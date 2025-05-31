import React, { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X, Star, Loader2, RefreshCw } from "lucide-react";
import { useApiMutation } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import {
	ServiceBenefitsGeneratedOptionsDto,
	GenerateServiceBenefitsOptionsRequest,
} from "@/interfaces/onboarding";
import { ServiceBenefits } from "./website-benefits-types";

interface BusinessFoundationData {
	service: {
		serviceCategory: string;
		specificService: string;
		additionalDetails: string;
	};
	targetAudience: {
		ageRange: string;
		interests: string[];
		incomeLevel: string;
		location: string;
		businessType: string;
		additionalDetails: string;
	};
	problemSolved: {
		selectedProblems: string[];
		additionalDetails: string;
	};
}

interface BenefitsFormStepProps {
	formData: ServiceBenefits;
	onBenefitsChange: (
		field: keyof ServiceBenefits,
		value: string | string[]
	) => void;
	onAddBenefit: (benefit: string) => void;
	onRemoveBenefit: (benefit: string) => void;
	businessFoundationData?: BusinessFoundationData;
}

const BenefitsFormStep: React.FC<BenefitsFormStepProps> = ({
	formData,
	onBenefitsChange,
	onAddBenefit,
	onRemoveBenefit,
	businessFoundationData,
}) => {
	const [customBenefit, setCustomBenefit] = useState("");
	const [commonBenefits, setCommonBenefits] = useState<string[]>([]);
	const [isLoadingOptions, setIsLoadingOptions] = useState(false);
	const [hasError, setHasError] = useState(false);
	const showErrorToast = useErrorToast();
	const lastRequestData = useRef<string>("");

	// Create a stable hash of the data to prevent duplicate calls
	const requestDataHash = useMemo(() => {
		if (!businessFoundationData) return "";

		const data = {
			problems: businessFoundationData.problemSolved.selectedProblems
				.sort()
				.join(","),
			problemsDetails: businessFoundationData.problemSolved.additionalDetails,
			serviceCategory: businessFoundationData.service.serviceCategory,
			specificService: businessFoundationData.service.specificService,
			serviceDetails: businessFoundationData.service.additionalDetails,
			ageRange: businessFoundationData.targetAudience.ageRange,
			interests: businessFoundationData.targetAudience.interests
				.sort()
				.join(","),
			incomeLevel: businessFoundationData.targetAudience.incomeLevel,
			location: businessFoundationData.targetAudience.location,
			businessType: businessFoundationData.targetAudience.businessType,
			audienceDetails: businessFoundationData.targetAudience.additionalDetails,
		};
		return JSON.stringify(data);
	}, [businessFoundationData]);

	const { mutate: generateServiceBenefits } = useApiMutation<
		Response<ServiceBenefitsGeneratedOptionsDto>,
		GenerateServiceBenefitsOptionsRequest
	>("/onboarding/generate/service-benefits-options", "POST", {
		onSuccess: (response) => {
			setCommonBenefits(response.data.benefits);
			setIsLoadingOptions(false);
			setHasError(false);
		},
		onError: (error) => {
			console.error("Failed to generate service benefits options:", error);
			setIsLoadingOptions(false);
			setHasError(true);
			showErrorToast(error);
			// Fallback to some basic options
			setCommonBenefits([
				"Save Time",
				"Reduce Costs",
				"Increase Productivity",
				"Expert Guidance",
				"Peace of Mind",
				"Professional Results",
				"Avoid Mistakes",
				"Faster Implementation",
				"Better Outcomes",
				"Strategic Advantage",
				"Proven Methods",
				"Quality Assurance",
				"Risk Reduction",
				"Efficiency Boost",
				"Cost Effectiveness",
				"Time Optimization",
				"Expert Support",
				"Reliable Solutions",
				"Competitive Edge",
				"Measurable Results",
			]);
		},
	});

	const fetchServiceBenefits = () => {
		// Prevent duplicate calls with the same data
		if (lastRequestData.current === requestDataHash || isLoadingOptions) {
			return;
		}

		if (
			!businessFoundationData ||
			!businessFoundationData.problemSolved.selectedProblems.length ||
			!businessFoundationData.service.serviceCategory ||
			!businessFoundationData.targetAudience.ageRange
		) {
			// Use fallback benefits if business foundation data is not available
			setCommonBenefits([
				"Save Time",
				"Reduce Costs",
				"Increase Productivity",
				"Expert Guidance",
				"Peace of Mind",
				"Professional Results",
				"Avoid Mistakes",
				"Faster Implementation",
				"Better Outcomes",
				"Strategic Advantage",
				"Proven Methods",
				"Quality Assurance",
				"Risk Reduction",
				"Efficiency Boost",
				"Cost Effectiveness",
				"Time Optimization",
				"Expert Support",
				"Reliable Solutions",
				"Competitive Edge",
				"Measurable Results",
			]);
			return;
		}

		setIsLoadingOptions(true);
		setHasError(false);
		lastRequestData.current = requestDataHash;

		generateServiceBenefits({
			params: {},
			body: {
				problemsData: {
					selectedProblems:
						businessFoundationData.problemSolved.selectedProblems,
					additionalDetails:
						businessFoundationData.problemSolved.additionalDetails,
				},
				serviceContext: {
					serviceCategory: businessFoundationData.service.serviceCategory,
					specificService: businessFoundationData.service.specificService,
					additionalDetails: businessFoundationData.service.additionalDetails,
				},
				targetAudienceContext: {
					ageRange: businessFoundationData.targetAudience.ageRange,
					interests: businessFoundationData.targetAudience.interests,
					incomeLevel: businessFoundationData.targetAudience.incomeLevel,
					location: businessFoundationData.targetAudience.location,
					businessType: businessFoundationData.targetAudience.businessType,
					additionalDetails:
						businessFoundationData.targetAudience.additionalDetails,
				},
			},
		});
	};

	useEffect(() => {
		fetchServiceBenefits();
	}, [requestDataHash]);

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
			{/* Loading State - Show once for all service benefits */}
			{isLoadingOptions && (
				<div className="flex items-center justify-center py-8 border rounded-lg bg-muted/10">
					<div className="flex items-center space-x-2">
						<Loader2 className="w-5 h-5 animate-spin text-primary" />
						<span className="text-sm text-muted-foreground">
							Analyzing your business to generate personalized service
							benefits...
						</span>
					</div>
				</div>
			)}

			{/* Selected Benefits */}
			{!isLoadingOptions && formData.benefits.length > 0 && (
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
			{!isLoadingOptions && formData.benefits.length < 3 && (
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
			{!isLoadingOptions &&
				formData.benefits.length < 3 &&
				availableBenefits.length > 0 && (
					<div className="space-y-3">
						<div className="flex items-center justify-between">
							<label className="text-sm font-medium text-foreground">
								Or choose from personalized benefits
							</label>
							{hasError && (
								<Button
									variant="outline"
									size="sm"
									onClick={fetchServiceBenefits}
									disabled={isLoadingOptions}
									className="text-xs"
								>
									<RefreshCw
										className={`w-3 h-3 mr-1 ${
											isLoadingOptions ? "animate-spin" : ""
										}`}
									/>
									Retry
								</Button>
							)}
						</div>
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

						{hasError && (
							<div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
								<p className="text-xs text-yellow-800">
									Using fallback benefits. Click "Retry" to generate
									personalized options.
								</p>
							</div>
						)}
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
			{!isLoadingOptions && (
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
			)}
		</div>
	);
};

export default BenefitsFormStep;
