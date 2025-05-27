"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowLeft } from "lucide-react";

import ProgressIndicator from "../progress-indicator";
import WebsiteFormStep from "./website-form-step";
import BenefitsFormStep from "./benefits-form-step";

import {
	WebsiteBenefitsFormData,
	WebsiteInfo,
	ServiceBenefits,
	questions,
} from "./website-benefits-types";
import { OnboardingSteps } from "@/enums";

interface WebsiteBenefitsStepProps {
	onStepChange?: (step: string) => void;
}

const WebsiteBenefitsStep: React.FC<WebsiteBenefitsStepProps> = ({
	onStepChange,
}) => {
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [formData, setFormData] = useState<WebsiteBenefitsFormData>({
		website: {
			websiteUrl: "",
			hasWebsite: true,
		},
		benefits: {
			benefits: [],
			additionalDetails: "",
		},
	});

	const currentQuestion = questions[currentQuestionIndex];

	const getCurrentValue = () => {
		if (currentQuestion.id === "website") {
			return (
				formData.website.websiteUrl.trim() ||
				formData.website.hasWebsite === false
			);
		}
		if (currentQuestion.id === "benefits") {
			return formData.benefits.benefits.length >= 3;
		}
		return false;
	};

	const currentValue = getCurrentValue();

	const handleWebsiteChange = (
		field: keyof WebsiteInfo,
		value: string | boolean
	) => {
		setFormData((prev) => ({
			...prev,
			website: {
				...prev.website,
				[field]: value,
			},
		}));
	};

	const handleBenefitsChange = (
		field: keyof ServiceBenefits,
		value: string | string[]
	) => {
		setFormData((prev) => ({
			...prev,
			benefits: {
				...prev.benefits,
				[field]: value,
			},
		}));
	};

	const addBenefit = (benefit: string) => {
		if (
			!formData.benefits.benefits.includes(benefit) &&
			formData.benefits.benefits.length < 3
		) {
			handleBenefitsChange("benefits", [
				...formData.benefits.benefits,
				benefit,
			]);
		}
	};

	const removeBenefit = (benefit: string) => {
		handleBenefitsChange(
			"benefits",
			formData.benefits.benefits.filter((b) => b !== benefit)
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
		console.log("Continuing to 'Making Your Brand Memorable' step", formData);
		if (onStepChange) {
			onStepChange(OnboardingSteps.BRANDING);
		}
	};

	const canProceed = Boolean(currentValue);

	const getNextButtonText = () => {
		if (currentQuestionIndex === questions.length - 1) {
			return "Continue to Branding";
		}
		return "Continue";
	};

	const renderCurrentStep = () => {
		switch (currentQuestion.type) {
			case "website":
				return (
					<WebsiteFormStep
						formData={formData.website}
						onWebsiteChange={handleWebsiteChange}
					/>
				);
			case "benefits":
				return (
					<BenefitsFormStep
						formData={formData.benefits}
						onBenefitsChange={handleBenefitsChange}
						onAddBenefit={addBenefit}
						onRemoveBenefit={removeBenefit}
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
							{getNextButtonText()}
							<ChevronRight className="w-4 h-4" />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default WebsiteBenefitsStep;
