"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";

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

interface OnboardingData {
	id: string;
	userId: string;
	status: string;
	currentStep?: string;
	businessFoundationData?: {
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
	};
	customerPsychologyData?: any;
	websiteBenefitsData?: any;
	brandingData?: any;
	contentSocialProofData?: any;
	technicalSetupData?: any;
	metaData?: any;
	createdAt: string;
	updatedAt: string;
	completedAt?: string;
}

const WebsiteBenefitsStep: React.FC<WebsiteBenefitsStepProps> = ({
	onStepChange,
}) => {
	const showErrorToast = useErrorToast();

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

	// Fetch onboarding data to get business foundation information
	const { data: onboardingData } = useApiQuery<Response<OnboardingData>>(
		["onboarding"],
		"/onboarding"
	);

	// URL validation function
	const isValidUrl = (url: string): boolean => {
		if (!url.trim()) return false;

		try {
			// Add protocol if missing
			const urlToTest = url.startsWith("http") ? url : `https://${url}`;
			const urlObj = new URL(urlToTest);

			// Basic validation: must have a valid domain
			return urlObj.hostname.includes(".") && urlObj.hostname.length > 3;
		} catch {
			return false;
		}
	};

	const { mutate: saveWebsiteBenefits, isPending: isSaving } = useApiMutation<
		Response<any>,
		{
			website: WebsiteInfo;
			benefits: ServiceBenefits;
		},
		{}
	>(() => "/onboarding/website-benefits", "PUT", {
		onSuccess: () => {
			if (onStepChange) {
				onStepChange(OnboardingSteps.BRANDING);
			}
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const currentQuestion = questions[currentQuestionIndex];

	const getCurrentValue = () => {
		if (currentQuestion.id === "website") {
			// If user says they don't have a website, that's valid
			if (formData.website.hasWebsite === false) {
				return true;
			}

			// If they have a website, validate the URL
			const url = formData.website.websiteUrl.trim();
			if (!url) {
				return false; // URL is required if hasWebsite is true
			}

			return isValidUrl(url);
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
		// Normalize the website URL if provided
		let normalizedWebsiteUrl = formData.website.websiteUrl.trim();
		if (normalizedWebsiteUrl && !normalizedWebsiteUrl.startsWith("http")) {
			normalizedWebsiteUrl = `https://${normalizedWebsiteUrl}`;
		}

		saveWebsiteBenefits({
			params: {},
			body: {
				website: {
					...formData.website,
					websiteUrl: normalizedWebsiteUrl,
				},
				benefits: formData.benefits,
			},
		});
	};

	const canProceed = Boolean(currentValue);

	const getNextButtonText = () => {
		if (isSaving) {
			return "Saving...";
		}
		if (currentQuestionIndex === questions.length - 1) {
			return "Save & Continue to Branding";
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
						businessFoundationData={
							onboardingData?.data?.businessFoundationData
						}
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
