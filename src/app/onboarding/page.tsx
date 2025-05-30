"use client";

import { useState } from "react";
import { OnboardingSteps } from "@/enums";
import { useApiQuery } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import OnboardingStepsComponent from "./_components/onboarding-steps";

interface OnboardingData {
	id: string;
	userId: string;
	status: string;
	currentStep?: string;
	businessFoundationData?: any;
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

const OnboardingPage = () => {
	const [manualStep, setManualStep] = useState<string>("");
	const showErrorToast = useErrorToast();

	const getStepFromStatus = (status: string, currentStep?: string): string => {
		if (currentStep) {
			return currentStep;
		}

		switch (status) {
			case "started":
				return OnboardingSteps.BUSINESS_FOUNDATION;
			case "business_foundation_completed":
				return OnboardingSteps.CUSTOMER_PSYCHOLOGY;
			case "customer_psychology_completed":
				return OnboardingSteps.WEBSITE_BENEFITS;
			case "website_benefits_completed":
				return OnboardingSteps.BRANDING;
			case "branding_completed":
				return OnboardingSteps.CONTENT_SOCIAL_PROOF;
			case "content_social_proof_completed":
				return OnboardingSteps.TECHNICAL_SETUP;
			case "technical_setup_completed":
			case "completed":
				return OnboardingSteps.TECHNICAL_SETUP;
			default:
				return OnboardingSteps.BUSINESS_FOUNDATION;
		}
	};

	const {
		data: onboardingData,
		isLoading,
		error,
	} = useApiQuery<Response<OnboardingData>>(
		["onboarding-progress"],
		"/onboarding",
		{
			refetchOnWindowFocus: false,
			retry: 1,
		}
	);

	const activeStep =
		manualStep ||
		(onboardingData?.data
			? getStepFromStatus(
					onboardingData.data.status,
					onboardingData.data.currentStep
			  )
			: "") ||
		OnboardingSteps.BUSINESS_FOUNDATION;

	const handleStepChange = (step: string) => {
		setManualStep(step);
	};

	if (error && !manualStep) {
		showErrorToast(error);
	}

	if (isLoading && !manualStep) {
		return (
			<div className="w-full h-full flex items-center justify-center">
				<div className="text-center space-y-4">
					<div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mx-auto"></div>
				</div>
			</div>
		);
	}

	return (
		<div className="w-full h-full">
			<OnboardingStepsComponent
				activeStep={activeStep}
				onStepChange={handleStepChange}
			/>
		</div>
	);
};

export default OnboardingPage;
