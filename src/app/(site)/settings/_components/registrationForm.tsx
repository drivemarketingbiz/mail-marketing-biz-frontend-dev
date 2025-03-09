"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation } from "@/hooks/useApi";
import { A2PRegistration } from "@/interfaces/twilio";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Building2, User } from "lucide-react";
import { formSchema } from "./formSchema";
import StepOne from "./formSteps/stepOne";
import StepTwo from "./formSteps/stepTwo";
import StepThree from "./formSteps/stepThree";

interface RegistrationFormProps {
	phoneNumber: string;
	a2pRegistration?: A2PRegistration;
	onRegistrationComplete: () => void;
}

export default function RegistrationForm({
	phoneNumber,
	a2pRegistration,
	onRegistrationComplete,
}: RegistrationFormProps) {
	const { toast } = useToast();
	const [currentStep, setCurrentStep] = useState(1);
	const [isSubmitting, setIsSubmitting] = useState(false);

	// Initialize form with existing data or defaults
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		mode: "onBlur",
		criteriaMode: "all",
		defaultValues: {
			businessType: a2pRegistration?.businessType || "US/Canada",
			hasEIN: a2pRegistration?.hasEIN || false,
			ein: a2pRegistration?.ein || "",
			hasSecondaryProfile: a2pRegistration?.hasSecondaryProfile || false,
			businessDetails: {
				legalBusinessName:
					a2pRegistration?.businessDetails?.legalBusinessName || "",
				businessType: a2pRegistration?.businessDetails?.businessType || "",
				industry: a2pRegistration?.businessDetails?.industry || "",
				websiteUrl: a2pRegistration?.businessDetails?.websiteUrl || "",
				regionsOfOperation:
					a2pRegistration?.businessDetails?.regionsOfOperation || "",
				businessAddress:
					a2pRegistration?.businessDetails?.businessAddress || "",
			},
			authorizedRepresentative: {
				name: a2pRegistration?.authorizedRepresentative?.name || "",
				email: a2pRegistration?.authorizedRepresentative?.email || "",
				phone: a2pRegistration?.authorizedRepresentative?.phone || "",
				title: a2pRegistration?.authorizedRepresentative?.title || "",
			},
			companyType: a2pRegistration?.companyType || "",
			brandType: a2pRegistration?.brandType || "",
			campaignUseCase: a2pRegistration?.campaignUseCase || "",
			messagingService: a2pRegistration?.messagingService || "",
			campaignDescription: a2pRegistration?.campaignDescription || "",
			sampleMessages: a2pRegistration?.sampleMessages || ["", "", ""],
			messageContents: {
				includesPhoneNumbers:
					a2pRegistration?.messageContents?.includesPhoneNumbers || false,
				includesLinks: a2pRegistration?.messageContents?.includesLinks || false,
			},
			endUserConsent: a2pRegistration?.endUserConsent || "",
			optInMessage: a2pRegistration?.optInMessage || "",
		},
	});

	// API mutation for saving A2P registration
	const { mutate: saveA2PRegistration } = useApiMutation<
		any,
		z.infer<typeof formSchema>
	>("/settings/twilio/a2p-registration", "POST", {
		onSuccess: () => {
			toast({
				title: "A2P Registration Submitted",
				description:
					"Your A2P 10DLC registration has been submitted successfully.",
			});
			onRegistrationComplete();
		},
		onError: (error) => {
			toast({
				variant: "destructive",
				title: "Error submitting registration",
				description:
					error.response?.data?.meta?.errors?.[0] || "An error occurred",
			});
			setIsSubmitting(false);
		},
	});

	// Handle form submission
	const onSubmit = (values: z.infer<typeof formSchema>) => {
		// If hasEIN is false, we don't need to validate the EIN field
		if (!values.hasEIN) {
			values.ein = ""; // Clear the EIN field
		}

		// If hasSecondaryProfile is false, we don't need to validate the businessDetails and authorizedRepresentative fields
		if (!values.hasSecondaryProfile) {
			// Set default empty values for businessDetails and authorizedRepresentative
			values.businessDetails = {
				legalBusinessName: "",
				businessType: "",
				industry: "",
				websiteUrl: "",
				regionsOfOperation: "",
				businessAddress: "",
			};
			values.authorizedRepresentative = {
				name: "",
				email: "",
				phone: "",
				title: "",
			};
		}

		// Ensure all required fields are set
		if (!values.brandType) {
			values.brandType = "Consumer"; // Default value
		}

		if (!values.campaignUseCase) {
			values.campaignUseCase = "Transactional"; // Default value
		}

		if (!values.messagingService) {
			values.messagingService = "Twilio"; // Default value
		}

		setIsSubmitting(true);
		saveA2PRegistration({ params: {}, body: values });
	};

	// Handle next step
	const handleNextStep = async () => {
		let fieldsToValidate: string[] = [];

		// Determine which fields to validate based on the current step
		if (currentStep === 1) {
			fieldsToValidate = ["businessType", "hasEIN", "hasSecondaryProfile"];

			// Only validate EIN if hasEIN is true
			if (form.watch("hasEIN")) {
				fieldsToValidate.push("ein");
			}
		} else if (currentStep === 2) {
			// Only validate business details and authorized representative if hasSecondaryProfile is true
			if (form.watch("hasSecondaryProfile")) {
				fieldsToValidate = [
					"businessDetails.legalBusinessName",
					"businessDetails.businessType",
					"businessDetails.industry",
					"businessDetails.websiteUrl",
					"businessDetails.regionsOfOperation",
					"businessDetails.businessAddress",
					"authorizedRepresentative.name",
					"authorizedRepresentative.email",
					"authorizedRepresentative.phone",
					"authorizedRepresentative.title",
				];
			} else {
				// Skip validation if secondary profile is not needed
				setCurrentStep(3);
				return;
			}
		} else if (currentStep === 3) {
			fieldsToValidate = [
				"companyType",
				"brandType",
				"campaignUseCase",
				"messagingService",
				"campaignDescription",
				"sampleMessages.0",
				"sampleMessages.1",
				"sampleMessages.2",
				"messageContents.includesPhoneNumbers",
				"messageContents.includesLinks",
				"endUserConsent",
				"optInMessage",
			];
		}

		// Validate only the fields that are required based on user selections
		let hasErrors = false;

		// Special handling for form submission
		if (currentStep === 3) {
			// For the final step, we'll validate the entire form
			const result = await form.trigger();
			if (!result) {
				hasErrors = true;
			}
		} else {
			// For earlier steps, validate only the relevant fields
			for (const field of fieldsToValidate) {
				const fieldValid = await form.trigger(field as any);
				if (!fieldValid) {
					hasErrors = true;
				}
			}
		}

		if (!hasErrors) {
			// If we're on step 1 and hasSecondaryProfile is false, skip step 2
			if (currentStep === 1 && !form.watch("hasSecondaryProfile")) {
				setCurrentStep(3); // Skip to step 3
			} else {
				setCurrentStep(currentStep + 1);
			}
		} else {
			// Show a toast with error message
			toast({
				variant: "destructive",
				title: "Validation Error",
				description:
					"Please fix the errors before proceeding to the next step.",
			});
		}
	};

	// Handle previous step
	const handlePreviousStep = () => {
		// If we're on step 3 and hasSecondaryProfile is false, go back to step 1
		if (currentStep === 3 && !form.watch("hasSecondaryProfile")) {
			setCurrentStep(1);
		} else {
			setCurrentStep(currentStep - 1);
		}
	};

	// Calculate progress percentage
	const calculateProgress = () => {
		// If user doesn't need a secondary profile, we only have 2 steps (step 1 and step 3)
		const totalSteps = form.watch("hasSecondaryProfile") ? 3 : 2;

		// If we're on step 3 but there's no secondary profile, we're actually on the 2nd step of 2
		if (currentStep === 3 && !form.watch("hasSecondaryProfile")) {
			return Math.round((2 / totalSteps) * 100);
		}

		return Math.round((currentStep / totalSteps) * 100);
	};

	// Get step title
	const getStepTitle = (step: number) => {
		// If we're on step 3 but there's no secondary profile, adjust the display
		if (step === 3 && !form.watch("hasSecondaryProfile")) {
			return "Campaign Information";
		}

		switch (step) {
			case 1:
				return "Business Information";
			case 2:
				return "Business Details";
			case 3:
				return "Campaign Information";
			default:
				return "";
		}
	};

	// Get step icon
	const getStepIcon = (step: number) => {
		switch (step) {
			case 1:
				return <Building2 className="h-5 w-5" />;
			case 2:
				return <Building2 className="h-5 w-5" />;
			case 3:
				return <User className="h-5 w-5" />;
			default:
				return null;
		}
	};

	return (
		<Card className="border-0 shadow-none">
			<CardContent className="p-0">
				{/* Progress indicator */}
				<div className="mb-8">
					<div className="flex items-center justify-between mb-2">
						<div className="flex items-center gap-2">
							<div className="bg-primary/10 p-2 rounded-full">
								{getStepIcon(currentStep)}
							</div>
							<h3 className="font-medium">
								{form.watch("hasSecondaryProfile") || currentStep !== 3 ? (
									<>
										Step {currentStep}: {getStepTitle(currentStep)}
									</>
								) : (
									<>Step 2 of 2: {getStepTitle(currentStep)}</>
								)}
							</h3>
						</div>
						<Badge variant="outline">{calculateProgress()}% Complete</Badge>
					</div>
					<div className="w-full bg-muted rounded-full h-2 mb-1">
						<div
							className="bg-primary h-2 rounded-full transition-all duration-300 ease-in-out"
							style={{ width: `${calculateProgress()}%` }}
						></div>
					</div>
					<div className="flex justify-between text-xs text-muted-foreground">
						{form.watch("hasSecondaryProfile") ? (
							<>
								<span>Step 1: Business Info</span>
								<span>Step 2: Business Details</span>
								<span>Step 3: Campaign Info</span>
							</>
						) : (
							<>
								<span>Step 1: Business Info</span>
								<span>Step 2: Campaign Info</span>
							</>
						)}
					</div>
				</div>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						{currentStep === 1 && (
							<StepOne form={form} handleNextStep={handleNextStep} />
						)}

						{currentStep === 2 && (
							<StepTwo
								form={form}
								handleNextStep={handleNextStep}
								handlePreviousStep={handlePreviousStep}
							/>
						)}

						{currentStep === 3 && (
							<StepThree
								form={form}
								handlePreviousStep={handlePreviousStep}
								isSubmitting={isSubmitting}
							/>
						)}
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}
