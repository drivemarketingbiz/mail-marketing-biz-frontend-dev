import React, { useState, useEffect, useRef, useMemo } from "react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, X, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApiMutation } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import {
	TimelineGeneratedOptionsDto,
	GenerateTimelineOptionsRequest,
} from "@/interfaces/onboarding";
import {
	ResultsTimeline,
	ServiceOffering,
	TargetAudience,
	ProblemsSolved,
} from "./business-foundation-types";

interface TimelineFormStepProps {
	formData: ResultsTimeline;
	onTimelineChange: (
		field: keyof ResultsTimeline,
		value: string | string[]
	) => void;
	onAddMilestone: (milestone: string) => void;
	onRemoveMilestone: (milestone: string) => void;
	// Add previous step data props
	serviceData: ServiceOffering;
	targetAudienceData: TargetAudience;
	problemsData: ProblemsSolved;
}

const TimelineFormStep: React.FC<TimelineFormStepProps> = ({
	formData,
	onTimelineChange,
	onAddMilestone,
	onRemoveMilestone,
	serviceData,
	targetAudienceData,
	problemsData,
}) => {
	const [timeframeOptions, setTimeframeOptions] = useState<string[]>([]);
	const [milestoneOptions, setMilestoneOptions] = useState<string[]>([]);
	const [isLoadingOptions, setIsLoadingOptions] = useState(false);
	const [hasError, setHasError] = useState(false);
	const showErrorToast = useErrorToast();
	const lastRequestData = useRef<string>("");

	// Create a stable hash of the data to prevent duplicate calls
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

	const { mutate: generateTimelineOptions } = useApiMutation<
		Response<TimelineGeneratedOptionsDto>,
		GenerateTimelineOptionsRequest
	>("/onboarding/generate/timeline-options", "POST", {
		onSuccess: (response) => {
			setTimeframeOptions(response.data.timeframes);
			setMilestoneOptions(response.data.milestones);
			setIsLoadingOptions(false);
			setHasError(false);
		},
		onError: (error) => {
			console.error("Failed to generate timeline options:", error);
			setIsLoadingOptions(false);
			setHasError(true);
			showErrorToast(error);
			// Fallback to some basic options
			setTimeframeOptions([
				"Immediately",
				"One Week",
				"Two Weeks",
				"One Month",
				"Two Months",
				"Three Months",
				"Six Months",
				"One Year",
				"Ongoing Results",
				"Progressive Timeline",
			]);
			setMilestoneOptions([
				"First Sale",
				"System Setup",
				"Team Training",
				"Process Optimization",
				"Initial Results",
				"Strategy Implementation",
				"Goal Achievement",
				"Performance Improvement",
				"Cost Savings",
				"Revenue Growth",
			]);
		},
	});

	const fetchTimelineOptions = () => {
		// Prevent duplicate calls with the same data
		if (lastRequestData.current === requestDataHash || isLoadingOptions) {
			return;
		}

		if (
			!problemsData.selectedProblems.length ||
			!serviceData.serviceCategory ||
			!targetAudienceData.ageRange
		) {
			setTimeframeOptions([
				"Immediately",
				"One Week",
				"Two Weeks",
				"One Month",
				"Two Months",
				"Three Months",
				"Six Months",
				"One Year",
				"Ongoing Results",
				"Progressive Timeline",
			]);
			setMilestoneOptions([
				"First Sale",
				"System Setup",
				"Team Training",
				"Process Optimization",
				"Initial Results",
				"Strategy Implementation",
				"Goal Achievement",
				"Performance Improvement",
				"Cost Savings",
				"Revenue Growth",
			]);
			return;
		}

		setIsLoadingOptions(true);
		setHasError(false);
		lastRequestData.current = requestDataHash;

		generateTimelineOptions({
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
		fetchTimelineOptions();
	}, [requestDataHash]);

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{/* Loading State - Show once for both timeframes and milestones */}
			{isLoadingOptions && (
				<div className="flex items-center justify-center py-8 border rounded-lg bg-muted/10">
					<div className="flex items-center space-x-2">
						<Loader2 className="w-5 h-5 animate-spin text-primary" />
						<span className="text-sm text-muted-foreground">
							Analyzing your business to generate personalized timeframes and
							milestones...
						</span>
					</div>
				</div>
			)}

			{/* Timeframe Selection */}
			{!isLoadingOptions && (
				<div className="space-y-2">
					<div className="flex items-center justify-between">
						<label className="text-sm font-medium text-foreground">
							Results Timeframe
						</label>
						{hasError && (
							<Button
								variant="outline"
								size="sm"
								onClick={fetchTimelineOptions}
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

					<Select
						value={formData.timeframe}
						onValueChange={(value) => onTimelineChange("timeframe", value)}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Select when customers see results" />
						</SelectTrigger>
						<SelectContent>
							{timeframeOptions.map((timeframe) => (
								<SelectItem key={timeframe} value={timeframe}>
									{timeframe}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					{hasError && (
						<div className="p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
							<p className="text-xs text-yellow-800">
								Using fallback timeframes. Click "Retry" to generate
								personalized options.
							</p>
						</div>
					)}
				</div>
			)}

			{/* Selected Milestones */}
			{!isLoadingOptions && formData.milestones.length > 0 && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Selected Milestones ({formData.milestones.length})
					</label>
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.milestones.map((milestone) => (
							<Badge
								key={milestone}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => onRemoveMilestone(milestone)}
							>
								{milestone}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				</div>
			)}

			{/* Available Milestones */}
			{!isLoadingOptions && (
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<label className="text-sm font-medium text-foreground">
							Personalized Milestones (Select 2-4 that customers typically
							achieve)
						</label>
					</div>

					<div className="max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
						<div className="grid grid-cols-1 gap-2">
							{milestoneOptions
								.filter((milestone) => !formData.milestones.includes(milestone))
								.map((milestone) => (
									<button
										key={milestone}
										type="button"
										onClick={() => onAddMilestone(milestone)}
										className="text-sm p-3 text-left border rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
										disabled={formData.milestones.length >= 4}
									>
										{milestone}
									</button>
								))}
						</div>

						{hasError && (
							<div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
								<p className="text-xs text-yellow-800">
									Using fallback milestones. Click "Retry" to generate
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
					Additional Timeline Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onTimelineChange("additionalDetails", e.target.value)
					}
					placeholder="Describe any specific conditions, phases, or detailed timeline information..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default TimelineFormStep;
