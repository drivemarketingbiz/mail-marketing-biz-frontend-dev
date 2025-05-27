"use client";

import { useState } from "react";
import { OnboardingSteps } from "@/enums";
import OnboardingStepsComponent from "./_components/onboarding-steps";

const OnboardingPage = () => {
	const [activeStep, setActiveStep] = useState<string>(
		OnboardingSteps.BUSINESS_FOUNDATION
	);

	const handleStepChange = (step: string) => {
		setActiveStep(step);
	};

	return (
		<div className=" w-full h-full">
			<OnboardingStepsComponent
				activeStep={activeStep}
				onStepChange={handleStepChange}
			/>
		</div>
	);
};

export default OnboardingPage;
