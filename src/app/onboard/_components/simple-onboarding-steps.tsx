"use client";

import React from "react";
import { Check } from "lucide-react";
import { SimpleOnboardingSteps } from "@/enums";
import EmailSetupStep from "./email-setup-step";
import SmsSetupStep from "./sms-setup-step";
import DMSetupStep from "./dm-setup-step";
import CompleteStep from "./complete-step";

interface Step {
	id: string;
	title: string;
	description: string;
}

interface SimpleOnboardingStepsProps {
	activeStep: string;
	steps?: Step[];
	onStepChange?: (step: string) => void;
}

const defaultSteps: Step[] = [
	{
		id: SimpleOnboardingSteps.EMAIL_SETUP,
		title: "Connect Your Email",
		description: "Set up your email connection to send automated emails",
	},
	{
		id: SimpleOnboardingSteps.SMS_SETUP,
		title: "SMS & A2P Setup",
		description: "Configure SMS messaging and A2P registration",
	},
	{
		id: SimpleOnboardingSteps.DM_SETUP,
		title: "Social Media DMs",
		description: "Connect Facebook and Instagram for message management",
	},
	{
		id: SimpleOnboardingSteps.COMPLETE,
		title: "You're All Set!",
		description: "Your essential communications are ready to go",
	},
];

const SimpleOnboardingStepsComponent: React.FC<SimpleOnboardingStepsProps> = ({
	activeStep,
	steps = defaultSteps,
	onStepChange,
}) => {
	const getStepStatus = (stepId: string) => {
		const stepIndex = steps.findIndex((step) => step.id === stepId);
		const activeIndex = steps.findIndex((step) => step.id === activeStep);
		if (stepIndex < activeIndex) return "completed";
		if (stepIndex === activeIndex) return "current";
		return "upcoming";
	};

	const getCurrentStepContent = () => {
		const currentStep = steps.find((step) => step.id === activeStep);
		if (!currentStep) return null;

		if (activeStep === SimpleOnboardingSteps.EMAIL_SETUP) {
			return <EmailSetupStep onStepChange={onStepChange} />;
		}

		if (activeStep === SimpleOnboardingSteps.SMS_SETUP) {
			return <SmsSetupStep onStepChange={onStepChange} />;
		}

		if (activeStep === SimpleOnboardingSteps.DM_SETUP) {
			return <DMSetupStep onStepChange={onStepChange} />;
		}

		if (activeStep === SimpleOnboardingSteps.COMPLETE) {
			return <CompleteStep onStepChange={onStepChange} />;
		}

		return (
			<div className="flex flex-col items-center justify-center h-full">
				<div className="max-w-md text-center">
					<h1 className="text-3xl font-bold text-foreground mb-4">
						{currentStep.title}
					</h1>
					<p className="text-lg text-muted-foreground mb-8">
						{currentStep.description}
					</p>
					<div className="bg-muted/50 p-8 rounded-lg border-2 border-dashed border-border">
						<p className="text-muted-foreground">
							Placeholder content for {currentStep.title} step. This is where
							the actual onboarding content will be displayed.
						</p>
					</div>
				</div>
			</div>
		);
	};

	return (
		<div className="w-full h-full flex">
			<div className="w-full lg:w-[75%] flex items-start h-full overflow-y-auto justify-center bg-background px-10 py-20">
				{getCurrentStepContent()}
			</div>

			{/* Sidebar with steps */}
			<div className="hidden lg:block w-[25%] h-full bg-muted/30 border-l border-border p-8">
				<div className="mb-8">
					<h2 className="text-xl font-semibold text-foreground mb-2">
						Quick Setup
					</h2>
					<p className="text-sm text-muted-foreground">
						Get your essential communications up and running
					</p>
				</div>

				<div className="flex flex-col space-y-6">
					{steps.map((step, index) => {
						const status = getStepStatus(step.id);
						return (
							<div key={step.id} className="flex items-start">
								<div className="flex flex-col items-center mr-4">
									<div
										className={`h-8 w-8 flex items-center justify-center rounded-full border-2 transition-all duration-200
											${
												status === "completed"
													? "bg-primary border-primary text-primary-foreground shadow-sm"
													: status === "current"
													? "border-primary text-primary bg-primary/10 ring-2 ring-primary/20"
													: "border-muted text-muted-foreground bg-muted/30"
											}
										`}
									>
										{status === "completed" ? (
											<Check className="w-4 h-4" />
										) : (
											<span className="text-sm font-semibold">{index + 1}</span>
										)}
									</div>
									{index < steps.length - 1 && (
										<div
											className={`w-0.5 h-8 my-2 transition-colors duration-200 ${
												status === "completed" ? "bg-primary" : "bg-border"
											}`}
										></div>
									)}
								</div>
								<div className="flex-1 min-w-0">
									<p
										className={`text-sm font-medium transition-colors duration-200 ${
											status === "current"
												? "text-primary"
												: status === "completed"
												? "text-foreground"
												: "text-muted-foreground"
										}`}
									>
										{step.title}
									</p>
									<p
										className={`text-xs mt-1 transition-colors duration-200 ${
											status === "current"
												? "text-primary/70"
												: "text-muted-foreground"
										}`}
									>
										{step.description}
									</p>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
};

export default SimpleOnboardingStepsComponent;
