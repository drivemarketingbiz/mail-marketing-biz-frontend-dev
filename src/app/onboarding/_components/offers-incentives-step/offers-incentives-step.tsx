"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowLeft } from "lucide-react";

import ProgressIndicator from "../progress-indicator";
import FreeValueFormStep from "./free-value-form-step";
import IncentiveFormStep from "./incentive-form-step";

import {
	FormData,
	FreeValueOffer,
	IrresistibleIncentive,
	questions,
} from "./offers-incentives-types";
import { OnboardingSteps } from "@/enums";

interface OffersIncentivesStepProps {
	onStepChange?: (step: string) => void;
}

const OffersIncentivesStep: React.FC<OffersIncentivesStepProps> = ({
	onStepChange,
}) => {
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [formData, setFormData] = useState<FormData>({
		freeValue: {
			offerType: "",
			offerDetails: "",
			additionalDetails: "",
		},
		incentive: {
			incentiveType: "",
			incentiveDetails: "",
			additionalDetails: "",
		},
	});

	const currentQuestion = questions[currentQuestionIndex];

	const getCurrentValue = () => {
		if (currentQuestion.id === "freeValue") {
			const freeValue = formData.freeValue;
			return freeValue.offerType && freeValue.offerDetails;
		}
		if (currentQuestion.id === "incentive") {
			const incentive = formData.incentive;
			return incentive.incentiveType && incentive.incentiveDetails;
		}
		return false;
	};

	const currentValue = getCurrentValue();

	const handleFreeValueChange = (
		field: keyof FreeValueOffer,
		value: string
	) => {
		setFormData((prev) => ({
			...prev,
			freeValue: {
				...prev.freeValue,
				[field]: value,
				...(field === "offerType" ? { offerDetails: "" } : {}),
			},
		}));
	};

	const handleIncentiveChange = (
		field: keyof IrresistibleIncentive,
		value: string
	) => {
		setFormData((prev) => ({
			...prev,
			incentive: {
				...prev.incentive,
				[field]: value,
				...(field === "incentiveType" ? { incentiveDetails: "" } : {}),
			},
		}));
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
		console.log("Continuing to 'Your Website That Converts' step", formData);
		if (onStepChange) {
			onStepChange(OnboardingSteps.WEBSITE_BENEFITS);
		}
	};

	const canProceed = Boolean(currentValue);

	const renderCurrentStep = () => {
		switch (currentQuestion.type) {
			case "free-value":
				return (
					<FreeValueFormStep
						formData={formData.freeValue}
						onFreeValueChange={handleFreeValueChange}
					/>
				);
			case "incentive":
				return (
					<IncentiveFormStep
						formData={formData.incentive}
						onIncentiveChange={handleIncentiveChange}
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
							disabled={!canProceed}
							className="text-sm px-6"
						>
							{currentQuestionIndex === questions.length - 1
								? "Continue to Website Benefits"
								: "Continue"}
							<ChevronRight className="w-4 h-4" />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default OffersIncentivesStep;
