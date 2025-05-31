import React, { useState, useEffect, useRef, useMemo } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, X, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApiMutation } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import {
	TransformationGeneratedOptionsDto,
	GenerateTransformationOptionsRequest,
} from "@/interfaces/onboarding";
import {
	TransformationExperience,
	ServiceOffering,
	TargetAudience,
	ProblemsSolved,
} from "./business-foundation-types";

interface TransformationFormStepProps {
	formData: TransformationExperience;
	onTransformationChange: (
		field: keyof TransformationExperience,
		value: string | string[]
	) => void;
	onAddTransformation: (transformation: string) => void;
	onRemoveTransformation: (transformation: string) => void;
	serviceData: ServiceOffering;
	targetAudienceData: TargetAudience;
	problemsData: ProblemsSolved;
}

const TransformationFormStep: React.FC<TransformationFormStepProps> = ({
	formData,
	onTransformationChange,
	onAddTransformation,
	onRemoveTransformation,
	serviceData,
	targetAudienceData,
	problemsData,
}) => {
	const [transformationOptions, setTransformationOptions] = useState<string[]>(
		[]
	);
	const [isLoadingOptions, setIsLoadingOptions] = useState(false);
	const [hasError, setHasError] = useState(false);
	const showErrorToast = useErrorToast();
	const lastRequestData = useRef<string>("");

	const requestDataHash = useMemo(() => {
		const data = {
			problems: problemsData.selectedProblems.sort().join(","),
			problemsDetails: problemsData.additionalDetails,
			serviceCategory: serviceData.serviceCategory,
			specificService: serviceData.specificService,
			serviceDetails: serviceData.additionalDetails,
			ageRange: targetAudienceData.ageRange,
			interests: targetAudienceData.interests.sort().join(","),
			incomeLevel: targetAudienceData.incomeLevel,
			location: targetAudienceData.location,
			businessType: targetAudienceData.businessType,
			audienceDetails: targetAudienceData.additionalDetails,
		};
		return JSON.stringify(data);
	}, [
		problemsData.selectedProblems,
		problemsData.additionalDetails,
		serviceData.serviceCategory,
		serviceData.specificService,
		serviceData.additionalDetails,
		targetAudienceData.ageRange,
		targetAudienceData.interests,
		targetAudienceData.incomeLevel,
		targetAudienceData.location,
		targetAudienceData.businessType,
		targetAudienceData.additionalDetails,
	]);

	const { mutate: generateTransformationOptions } = useApiMutation<
		Response<TransformationGeneratedOptionsDto>,
		GenerateTransformationOptionsRequest
	>("/onboarding/generate/transformation-options", "POST", {
		onSuccess: (response) => {
			setTransformationOptions(response.data.transformations);
			setIsLoadingOptions(false);
			setHasError(false);
		},
		onError: (error) => {
			console.error("Failed to generate transformation options:", error);
			setIsLoadingOptions(false);
			setHasError(true);
			showErrorToast(error);
			setTransformationOptions([
				"Financial Freedom",
				"Increased Revenue",
				"Business Growth",
				"Improved Confidence",
				"Better Health",
				"Time Freedom",
				"Work-Life Balance",
				"Reduced Stress",
				"Professional Success",
				"Personal Growth",
			]);
		},
	});

	const fetchTransformationOptions = () => {
		if (lastRequestData.current === requestDataHash || isLoadingOptions) {
			return;
		}

		if (
			!problemsData.selectedProblems.length ||
			!serviceData.serviceCategory ||
			!targetAudienceData.ageRange
		) {
			setTransformationOptions([
				"Financial Freedom",
				"Increased Revenue",
				"Business Growth",
				"Improved Confidence",
				"Better Health",
				"Time Freedom",
				"Work-Life Balance",
				"Reduced Stress",
				"Professional Success",
				"Personal Growth",
			]);
			return;
		}

		setIsLoadingOptions(true);
		setHasError(false);
		lastRequestData.current = requestDataHash;

		generateTransformationOptions({
			params: {},
			body: {
				problemsData: {
					selectedProblems: problemsData.selectedProblems,
					additionalDetails: problemsData.additionalDetails,
				},
				serviceContext: {
					serviceCategory: serviceData.serviceCategory,
					specificService: serviceData.specificService,
					additionalDetails: serviceData.additionalDetails,
				},
				targetAudienceContext: {
					ageRange: targetAudienceData.ageRange,
					interests: targetAudienceData.interests,
					incomeLevel: targetAudienceData.incomeLevel,
					location: targetAudienceData.location,
					businessType: targetAudienceData.businessType,
					additionalDetails: targetAudienceData.additionalDetails,
				},
			},
		});
	};

	useEffect(() => {
		fetchTransformationOptions();
	}, [requestDataHash]);

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{/* Loading State - Show once for all transformation options */}
			{isLoadingOptions && (
				<div className="flex items-center justify-center py-8 border rounded-lg bg-muted/10">
					<div className="flex items-center space-x-2">
						<Loader2 className="w-5 h-5 animate-spin text-primary" />
						<span className="text-sm text-muted-foreground">
							Analyzing your business data to generate relevant
							transformations...
						</span>
					</div>
				</div>
			)}

			{/* Selected Transformations */}
			{!isLoadingOptions && formData.selectedTransformations.length > 0 && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Selected Transformations ({formData.selectedTransformations.length})
					</label>
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.selectedTransformations.map((transformation) => (
							<Badge
								key={transformation}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => onRemoveTransformation(transformation)}
							>
								{transformation}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				</div>
			)}

			{/* Available Transformations */}
			{!isLoadingOptions && (
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<label className="text-sm font-medium text-foreground">
							Personalized Transformations (Select 2-3 that best apply)
						</label>
						{hasError && (
							<Button
								variant="outline"
								size="sm"
								onClick={fetchTransformationOptions}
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

					<div className="max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
							{transformationOptions
								.filter(
									(transformation) =>
										!formData.selectedTransformations.includes(transformation)
								)
								.map((transformation) => (
									<button
										key={transformation}
										type="button"
										onClick={() => onAddTransformation(transformation)}
										className="text-sm p-3 text-left border rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
										disabled={formData.selectedTransformations.length >= 3}
									>
										{transformation}
									</button>
								))}
						</div>

						{hasError && (
							<div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
								<p className="text-xs text-yellow-800">
									Using fallback transformations. Click "Retry" to generate
									personalized options.
								</p>
							</div>
						)}
					</div>
				</div>
			)}

			{/* Additional Details */}
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Transformation Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onTransformationChange("additionalDetails", e.target.value)
					}
					placeholder="Describe the specific transformation journey or any unique outcomes your customers experience..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default TransformationFormStep;
