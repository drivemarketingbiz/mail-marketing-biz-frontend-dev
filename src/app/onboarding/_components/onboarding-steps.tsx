"use client";

import React from "react";
import { Check } from "lucide-react";
import { OnboardingSteps } from "@/enums";
import BusinessFoundationStep from "./business-foundation-step/business-foundation-step";
import CustomerPsychologyStep from "./customer-psychology-step/customer-psychology-step";
import OffersIncentivesStep from "./offers-incentives-step/offers-incentives-step";
import WebsiteBenefitsStep from "./website-benefits-step/website-benefits-step";
import BrandingStep from "./branding-step/branding-step";
import ContentSocialProofStep from "./content-social-proof-step/content-social-proof-step";
import TechnicalSetupStep from "./technical-setup-step/technical-setup-step";

interface Step {
	id: string;
	title: string;
	description: string;
}

interface OnboardingStepsProps {
	activeStep: string;
	steps?: Step[];
	onStepChange?: (step: string) => void;
}

const defaultSteps: Step[] = [
	{
		id: OnboardingSteps.BUSINESS_FOUNDATION,
		title: "Let's Start with Your Foundation",
		description:
			"Tell us about your business - what drives you and what you stand for",
	},
	{
		id: OnboardingSteps.CUSTOMER_PSYCHOLOGY,
		title: "Getting Inside Your Customer's Head",
		description:
			"Help us understand who you're serving and what makes them tick",
	},
	{
		id: OnboardingSteps.OFFERS_INCENTIVES,
		title: "Creating Irresistible Offers",
		description: "Let's craft offers that your customers simply can't refuse",
	},
	{
		id: OnboardingSteps.WEBSITE_BENEFITS,
		title: "Your Website That Converts",
		description: "We'll help you showcase why customers should choose you",
	},
	{
		id: OnboardingSteps.BRANDING,
		title: "Making Your Brand Memorable",
		description: "Time to create a look and feel that sticks in people's minds",
	},
	{
		id: OnboardingSteps.CONTENT_SOCIAL_PROOF,
		title: "Building Trust & Buzz",
		description:
			"Let's create content that builds credibility and gets people talking",
	},
	{
		id: OnboardingSteps.TECHNICAL_SETUP,
		title: "Getting Everything Connected",
		description:
			"Don't worry - we'll handle the techy stuff to track your success",
	},
];

const OnboardingStepsComponent: React.FC<OnboardingStepsProps> = ({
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

		if (activeStep === OnboardingSteps.BUSINESS_FOUNDATION) {
			return <BusinessFoundationStep onStepChange={onStepChange} />;
		}

		if (activeStep === OnboardingSteps.CUSTOMER_PSYCHOLOGY) {
			return <CustomerPsychologyStep onStepChange={onStepChange} />;
		}

		if (activeStep === OnboardingSteps.OFFERS_INCENTIVES) {
			return <OffersIncentivesStep onStepChange={onStepChange} />;
		}

		if (activeStep === OnboardingSteps.WEBSITE_BENEFITS) {
			return <WebsiteBenefitsStep onStepChange={onStepChange} />;
		}

		if (activeStep === OnboardingSteps.BRANDING) {
			return <BrandingStep onStepChange={onStepChange} />;
		}

		if (activeStep === OnboardingSteps.CONTENT_SOCIAL_PROOF) {
			return <ContentSocialProofStep onStepChange={onStepChange} />;
		}

		if (activeStep === OnboardingSteps.TECHNICAL_SETUP) {
			return <TechnicalSetupStep onStepChange={onStepChange} />;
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

			<div className="hidden lg:flex w-[25%] flex-col h-full items-start justify-start bg-card px-10 py-10 border-l border-border">
				<div className="mb-8">
					<h2 className="text-xl font-semibold text-foreground mb-2">
						Let's get you started
					</h2>
					<p className="text-sm text-muted-foreground">
						Help us understand your business and your customers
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
								<div
									className={`flex flex-col transition-colors duration-200 ${
										status === "completed"
											? "text-primary"
											: status === "current"
											? "text-foreground"
											: "text-muted-foreground"
									}`}
								>
									<h3 className="text-base font-semibold">{step.title}</h3>
									<p className="text-sm mt-1 leading-relaxed">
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

export default OnboardingStepsComponent;
