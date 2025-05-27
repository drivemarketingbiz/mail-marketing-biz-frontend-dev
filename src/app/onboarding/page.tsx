"use client";

import { OnboardingSteps } from "@/enums";
import OnboardingStepsComponent from "./_components/onboarding-steps";

const OnboardingPage = () => {
	return (
		<div className=" w-full h-full">
			<OnboardingStepsComponent
				activeStep={OnboardingSteps.BUSINESS_FOUNDATION}
			/>
		</div>
	);
};

export default OnboardingPage;
