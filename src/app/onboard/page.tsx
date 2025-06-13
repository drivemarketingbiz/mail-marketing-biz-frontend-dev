"use client";

import { useState } from "react";
import { SimpleOnboardingSteps } from "@/enums";
import { useApiQuery } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import SimpleOnboardingStepsComponent from "./_components/simple-onboarding-steps";

interface OnboardingData {
	id: string;
	userId: string;
	status: string;
	currentStep?: string;
	technicalSetupData?: any;
	metaData?: any;
	createdAt: string;
	updatedAt: string;
	completedAt?: string;
}

const SimpleOnboardingPage = () => {
	const [manualStep, setManualStep] = useState<string>("");
	const showErrorToast = useErrorToast();

	const getStepFromStatus = (status: string, currentStep?: string): string => {
		if (currentStep) {
			return currentStep;
		}

		switch (status) {
			case "started":
			case "simple_started":
				return SimpleOnboardingSteps.EMAIL_SETUP;
			case "email_setup_completed":
				return SimpleOnboardingSteps.SMS_SETUP;
			case "sms_setup_completed":
				return SimpleOnboardingSteps.DM_SETUP;
			case "dm_setup_completed":
			case "simple_completed":
			case "completed":
				return SimpleOnboardingSteps.COMPLETE;
			default:
				return SimpleOnboardingSteps.EMAIL_SETUP;
		}
	};

	const {
		data: onboardingData,
		isLoading,
		error,
	} = useApiQuery<Response<OnboardingData>>(
		["simple-onboarding-progress"],
		"/onboarding/simple",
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
		SimpleOnboardingSteps.EMAIL_SETUP;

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
			<SimpleOnboardingStepsComponent
				activeStep={activeStep}
				onStepChange={handleStepChange}
			/>
		</div>
	);
};

export default SimpleOnboardingPage;
