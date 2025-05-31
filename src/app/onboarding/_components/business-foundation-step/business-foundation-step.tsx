"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";

import ProgressIndicator from "../progress-indicator";
import ServiceFormStep from "./service-form-step";
import AudienceFormStep from "./audience-form-step";
import ProblemsFormStep from "./problems-form-step";
import TransformationFormStep from "./transformation-form-step";
import TimelineFormStep from "./timeline-form-step";

import {
	FormData,
	ServiceOffering,
	TargetAudience,
	ProblemsSolved,
	TransformationExperience,
	ResultsTimeline,
	questions,
} from "./business-foundation-types";
import { OnboardingSteps } from "@/enums";

interface BusinessFoundationStepProps {
	onStepChange?: (step: string) => void;
}

const BusinessFoundationStep: React.FC<BusinessFoundationStepProps> = ({
	onStepChange,
}) => {
	const showErrorToast = useErrorToast();

	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [formData, setFormData] = useState<FormData>({
		service: {
			serviceCategory: "",
			specificService: "",
			additionalDetails: "",
		},
		targetAudience: {
			ageRange: "",
			interests: [],
			incomeLevel: "",
			location: "",
			businessType: "",
			additionalDetails: "",
		},
		problemSolved: {
			selectedProblems: [],
			additionalDetails: "",
		},
		transformation: {
			selectedTransformations: [],
			additionalDetails: "",
		},
		resultsTimeline: {
			timeframe: "",
			milestones: [],
			additionalDetails: "",
		},
	});

	const { mutate: saveBusinessFoundation, isPending: isSaving } =
		useApiMutation<
			Response<any>,
			{
				service: ServiceOffering;
				targetAudience: TargetAudience;
				problemSolved: ProblemsSolved;
				transformation: TransformationExperience;
				resultsTimeline: ResultsTimeline;
			},
			{}
		>(() => "/onboarding/business-foundation", "PUT", {
			onSuccess: () => {
				if (onStepChange) {
					onStepChange(OnboardingSteps.CUSTOMER_PSYCHOLOGY);
				}
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const currentQuestion = questions[currentQuestionIndex];

	const getCurrentValue = () => {
		if (currentQuestion.id === "service") {
			const service = formData.service;
			return service.serviceCategory && service.specificService;
		}
		if (currentQuestion.id === "targetAudience") {
			const ta = formData.targetAudience;
			return (
				ta.ageRange &&
				ta.incomeLevel &&
				ta.location &&
				ta.businessType &&
				ta.interests.length > 0
			);
		}
		if (currentQuestion.id === "problemSolved") {
			return formData.problemSolved.selectedProblems.length > 0;
		}
		if (currentQuestion.id === "transformation") {
			return formData.transformation.selectedTransformations.length > 0;
		}
		if (currentQuestion.id === "resultsTimeline") {
			return (
				formData.resultsTimeline.timeframe &&
				formData.resultsTimeline.milestones.length > 0
			);
		}
		return formData[
			currentQuestion.id as keyof Omit<
				FormData,
				| "service"
				| "targetAudience"
				| "problemSolved"
				| "transformation"
				| "resultsTimeline"
			>
		] as string;
	};

	const currentValue = getCurrentValue();

	const handleInputChange = (value: string) => {
		setFormData((prev) => ({
			...prev,
			[currentQuestion.id]: value,
		}));
	};

	const handleServiceChange = (field: keyof ServiceOffering, value: string) => {
		setFormData((prev) => ({
			...prev,
			service: {
				...prev.service,
				[field]: value,
				...(field === "serviceCategory" ? { specificService: "" } : {}),
			},
		}));
	};

	const handleTargetAudienceChange = (
		field: keyof TargetAudience,
		value: string | string[]
	) => {
		setFormData((prev) => ({
			...prev,
			targetAudience: {
				...prev.targetAudience,
				[field]: value,
			},
		}));
	};

	const handleProblemsChange = (
		field: keyof ProblemsSolved,
		value: string | string[]
	) => {
		setFormData((prev) => ({
			...prev,
			problemSolved: {
				...prev.problemSolved,
				[field]: value,
			},
		}));
	};

	const handleTransformationChange = (
		field: keyof TransformationExperience,
		value: string | string[]
	) => {
		setFormData((prev) => ({
			...prev,
			transformation: {
				...prev.transformation,
				[field]: value,
			},
		}));
	};

	const handleTimelineChange = (
		field: keyof ResultsTimeline,
		value: string | string[]
	) => {
		setFormData((prev) => ({
			...prev,
			resultsTimeline: {
				...prev.resultsTimeline,
				[field]: value,
			},
		}));
	};

	const addInterest = (interest: string) => {
		if (!formData.targetAudience.interests.includes(interest)) {
			handleTargetAudienceChange("interests", [
				...formData.targetAudience.interests,
				interest,
			]);
		}
	};

	const removeInterest = (interest: string) => {
		handleTargetAudienceChange(
			"interests",
			formData.targetAudience.interests.filter((i) => i !== interest)
		);
	};

	const addProblem = (problem: string) => {
		if (!formData.problemSolved.selectedProblems.includes(problem)) {
			handleProblemsChange("selectedProblems", [
				...formData.problemSolved.selectedProblems,
				problem,
			]);
		}
	};

	const removeProblem = (problem: string) => {
		handleProblemsChange(
			"selectedProblems",
			formData.problemSolved.selectedProblems.filter((p) => p !== problem)
		);
	};

	const addTransformation = (transformation: string) => {
		if (
			!formData.transformation.selectedTransformations.includes(transformation)
		) {
			handleTransformationChange("selectedTransformations", [
				...formData.transformation.selectedTransformations,
				transformation,
			]);
		}
	};

	const removeTransformation = (transformation: string) => {
		handleTransformationChange(
			"selectedTransformations",
			formData.transformation.selectedTransformations.filter(
				(t) => t !== transformation
			)
		);
	};

	const addMilestone = (milestone: string) => {
		if (!formData.resultsTimeline.milestones.includes(milestone)) {
			handleTimelineChange("milestones", [
				...formData.resultsTimeline.milestones,
				milestone,
			]);
		}
	};

	const removeMilestone = (milestone: string) => {
		handleTimelineChange(
			"milestones",
			formData.resultsTimeline.milestones.filter((m) => m !== milestone)
		);
	};

	const handleNext = () => {
		if (currentQuestionIndex < questions.length - 1) {
			setCurrentQuestionIndex((prev) => prev + 1);
		} else {
			handleContinue();
		}
	};

	const handlePrevious = () => {
		if (currentQuestionIndex > 0) {
			setCurrentQuestionIndex((prev) => prev - 1);
		}
	};

	const handleContinue = () => {
		saveBusinessFoundation({
			params: {},
			body: {
				service: formData.service,
				targetAudience: formData.targetAudience,
				problemSolved: formData.problemSolved,
				transformation: formData.transformation,
				resultsTimeline: formData.resultsTimeline,
			},
		});
	};

	const canProceed =
		currentQuestion.id === "service" ||
		currentQuestion.id === "targetAudience" ||
		currentQuestion.id === "problemSolved" ||
		currentQuestion.id === "transformation" ||
		currentQuestion.id === "resultsTimeline"
			? Boolean(currentValue)
			: Boolean(currentValue && (currentValue as string).trim().length > 0);

	const renderCurrentStep = () => {
		switch (currentQuestion.type) {
			case "service":
				return (
					<ServiceFormStep
						formData={formData.service}
						onServiceChange={handleServiceChange}
					/>
				);
			case "audience":
				return (
					<AudienceFormStep
						formData={formData.targetAudience}
						onAudienceChange={handleTargetAudienceChange}
						onAddInterest={addInterest}
						onRemoveInterest={removeInterest}
					/>
				);
			case "problems":
				return (
					<ProblemsFormStep
						formData={formData.problemSolved}
						onProblemsChange={handleProblemsChange}
						onAddProblem={addProblem}
						onRemoveProblem={removeProblem}
					/>
				);
			case "transformation":
				return (
					<TransformationFormStep
						formData={formData.transformation}
						onTransformationChange={handleTransformationChange}
						onAddTransformation={addTransformation}
						onRemoveTransformation={removeTransformation}
						serviceData={formData.service}
						targetAudienceData={formData.targetAudience}
						problemsData={formData.problemSolved}
					/>
				);
			case "timeline":
				return (
					<TimelineFormStep
						formData={formData.resultsTimeline}
						onTimelineChange={handleTimelineChange}
						onAddMilestone={addMilestone}
						onRemoveMilestone={removeMilestone}
						serviceData={formData.service}
						targetAudienceData={formData.targetAudience}
						problemsData={formData.problemSolved}
					/>
				);
			case "input":
				return (
					<Input
						value={currentValue as string}
						onChange={(e) => handleInputChange(e.target.value)}
						placeholder={currentQuestion.placeholder}
						autoFocus
						className="w-full text-center text-base h-14 px-6 rounded-xl border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
					/>
				);
			case "textarea":
				return (
					<Textarea
						value={currentValue as string}
						onChange={(e) => handleInputChange(e.target.value)}
						placeholder={currentQuestion.placeholder}
						autoFocus
						className="w-full text-base min-h-[180px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
					/>
				);
			default:
				return null;
		}
	};

	return (
		<div className="max-w-4xl w-[600px] mx-auto">
			<ProgressIndicator
				currentStep={currentQuestionIndex}
				totalSteps={questions.length}
			/>

			<div className="space-y-8">
				<div className="text-center space-y-3">
					<h2 className="text-3xl font-semibold text-foreground leading-tight">
						{currentQuestion.question}
					</h2>
					{currentQuestion.subtitle && (
						<p className="text-muted-foreground text-sm">
							{currentQuestion.subtitle}
						</p>
					)}
				</div>

				<div className="space-y-6 w-full">
					{renderCurrentStep()}

					<div className="flex justify-between items-center pt-4">
						<Button
							variant="ghost"
							onClick={handlePrevious}
							disabled={currentQuestionIndex === 0}
							className="text-sm"
						>
							<ArrowLeft className="w-4 h-4" />
							Back
						</Button>

						<Button
							onClick={handleNext}
							disabled={!canProceed || isSaving}
							className="text-sm px-6"
							loading={isSaving}
						>
							{isSaving
								? "Saving..."
								: currentQuestionIndex === questions.length - 1
								? "Save & Continue to Customer Psychology"
								: "Continue"}
							<ChevronRight className="w-4 h-4" />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default BusinessFoundationStep;
