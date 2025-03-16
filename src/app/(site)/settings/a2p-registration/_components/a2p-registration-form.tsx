"use client";

import { useState } from "react";
import { Step, Stepper } from "./stepper";
import { ProfileNeedsForm } from "./profile-needs-form";
import { BusinessDetailsForm } from "./business-details-form";
import {
	A2PRegistrationFormValues,
	ProfileNeedsFormValues,
	BusinessDetailsFormValues,
} from "./schema";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";

const steps: Step[] = [
	{
		id: "profile-needs",
		name: "Profile needs",
	},
	{
		id: "business-details",
		name: "Business Details",
	},
	{
		id: "business-address",
		name: "Business Address",
	},
	{
		id: "review-submit",
		name: "Review and Submit",
	},
	{
		id: "register-brand",
		name: "Register Brand",
	},
	{
		id: "campaign-registration",
		name: "Campaign Registration",
	},
];

export default function A2PRegistrationForm() {
	const [currentStep, setCurrentStep] = useState(0);
	const [formData, setFormData] = useState<Partial<A2PRegistrationFormValues>>(
		{}
	);
	const { toast } = useToast();

	const handleStepClick = (stepIndex: number) => {
		// Only allow going back to previous steps or current step
		if (stepIndex <= currentStep) {
			setCurrentStep(stepIndex);
		}
	};

	const handleProfileNeedsSubmit = (data: ProfileNeedsFormValues) => {
		// If the business is not in US/Canada, show a message and don't proceed
		if (!data.isUSOrCanadaBusiness) {
			toast({
				title: "Not Eligible",
				description:
					"A2P 10DLC registration is only available for businesses located in the US or Canada.",
				variant: "destructive",
			});
			return;
		}

		// If user doesn't want to register as a secondary profile, reset the form
		if (data.isSecondaryProfile === false) {
			toast({
				title: "Form Reset",
				description: "Please select your options again.",
				variant: "default",
			});

			// Reset form data
			setFormData({});
			return;
		}

		// Save form data if user wants to proceed
		setFormData((prev) => ({
			...prev,
			profileNeeds: data,
		}));

		// Move to the next step
		setCurrentStep(1);
	};

	const handleBusinessDetailsSubmit = (data: BusinessDetailsFormValues) => {
		// If user indicated they have a tax ID but didn't provide a registration number
		if (formData.profileNeeds?.hasTaxId === true && !data.registrationNumber) {
			toast({
				title: "Registration Number Required",
				description:
					"You indicated your business has a tax ID. Please provide your registration number to continue.",
				variant: "destructive",
			});
			return;
		}

		setFormData((prev) => ({
			...prev,
			businessDetails: data,
		}));

		// Move to the next step
		setCurrentStep(2);
	};

	const handleBack = () => {
		setCurrentStep((prev) => Math.max(0, prev - 1));
	};

	// Update steps with completion status
	const updatedSteps = steps.map((step, index) => ({
		...step,
		isCompleted: index < currentStep,
		isCurrent: index === currentStep,
	}));

	// Render the current step content
	const renderStepContent = () => {
		switch (currentStep) {
			case 0:
				return (
					<ProfileNeedsForm
						defaultValues={formData.profileNeeds}
						onSubmit={handleProfileNeedsSubmit}
					/>
				);
			case 1:
				if (!formData.profileNeeds?.isUSOrCanadaBusiness) {
					return (
						<Card className="p-6">
							<p className="text-center text-muted-foreground">
								A2P 10DLC registration is only available for businesses located
								in the US or Canada. Please update your profile needs to
								proceed.
							</p>
						</Card>
					);
				}
				return (
					<BusinessDetailsForm
						defaultValues={formData.businessDetails}
						onSubmit={handleBusinessDetailsSubmit}
						onBack={handleBack}
						hasTaxId={formData.profileNeeds?.hasTaxId}
					/>
				);
			default:
				return (
					<Card className="p-6">
						<p className="text-center text-muted-foreground">
							This step is not yet implemented.
						</p>
					</Card>
				);
		}
	};

	return (
		<Stepper
			steps={updatedSteps}
			currentStep={currentStep}
			onStepClick={handleStepClick}
		>
			{renderStepContent()}
		</Stepper>
	);
}
