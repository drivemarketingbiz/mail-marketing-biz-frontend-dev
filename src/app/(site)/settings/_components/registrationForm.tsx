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
import {
	Building2,
	User,
	CheckCircle2,
	ArrowRight,
	ArrowLeft,
	Briefcase,
	MessageSquare,
	Info,
} from "lucide-react";
import { formSchema } from "./formSchema";
import StepOne from "./formSteps/stepOne";
import StepTwo from "./formSteps/stepTwo";
import StepThree from "./formSteps/stepThree";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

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
	const [showHelpTip, setShowHelpTip] = useState(false);

	// Initialize form with existing data or defaults
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		mode: "onBlur",
		criteriaMode: "all",
		defaultValues: {
			businessType: a2pRegistration?.businessType || "US/Canada",
			hasEIN: a2pRegistration?.hasEIN || false,
			ein: a2pRegistration?.ein || "",
			hasSecondaryProfile: true,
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

		// Always ensure hasSecondaryProfile is true
		values.hasSecondaryProfile = true;

		// Ensure all required fields are set
		if (!values.brandType || values.brandType === "") {
			values.brandType = "Consumer"; // Default value
		}

		if (!values.campaignUseCase || values.campaignUseCase === "") {
			values.campaignUseCase = "Transactional"; // Default value
		}

		if (!values.messagingService || values.messagingService === "") {
			values.messagingService = "Twilio"; // Default value
		}

		setIsSubmitting(true);
		saveA2PRegistration({ params: {}, body: values });
	};

	// Handle next step
	const handleNextStep = async () => {
		let fieldsToValidate: string[] = [];
		let hasErrors = false;

		// Determine which fields to validate based on the current step
		if (currentStep === 1) {
			fieldsToValidate = ["businessType", "hasEIN"];

			// Only validate EIN if hasEIN is true
			if (form.watch("hasEIN")) {
				fieldsToValidate.push("ein");
			}
		} else if (currentStep === 2) {
			// Always validate business details and authorized representative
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
		} else if (currentStep === 3) {
			// For the final step, validate specific fields first
			const fieldsToValidate = [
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

			// Validate each field individually first
			for (const field of fieldsToValidate) {
				const fieldValid = await form.trigger(field as any);
				if (!fieldValid) {
					hasErrors = true;
				}
			}

			// Then validate the entire form if no errors so far
			if (!hasErrors) {
				const result = await form.trigger();
				if (!result) {
					hasErrors = true;
				}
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
			setCurrentStep(currentStep + 1);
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
		setCurrentStep(currentStep - 1);
	};

	// Calculate progress percentage
	const calculateProgress = () => {
		// Always 3 steps total
		return Math.round((currentStep / 3) * 100);
	};

	// Get step title
	const getStepTitle = (step: number) => {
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
				return <Briefcase className="h-5 w-5" />;
			case 2:
				return <Building2 className="h-5 w-5" />;
			case 3:
				return <MessageSquare className="h-5 w-5" />;
			default:
				return null;
		}
	};

	// Get help tip content
	const getHelpTip = () => {
		switch (currentStep) {
			case 1:
				return "This information helps us identify your business for A2P 10DLC registration. Your EIN is required for US/Canada businesses.";
			case 2:
				return "Provide accurate business details and contact information for your authorized representative. This information will be verified.";
			case 3:
				return "Describe your messaging campaign and provide sample messages. This helps carriers understand your messaging patterns.";
			default:
				return "";
		}
	};

	return (
		<Card className="border shadow-sm rounded-xl overflow-hidden">
			<CardContent className="p-0">
				{/* Progress steps */}
				<div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b">
					<div className="flex items-center justify-between mb-6">
						<h3 className="text-xl font-semibold text-primary">
							A2P 10DLC Registration
						</h3>
						<Badge
							variant="outline"
							className="bg-white/80 text-primary font-medium"
						>
							Step {currentStep} of 3
						</Badge>
					</div>

					<div className="flex items-center justify-between mb-2">
						{[1, 2, 3].map((step) => (
							<div key={step} className="flex flex-col items-center relative">
								<div
									className={cn(
										"w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
										step < currentStep
											? "bg-primary text-white"
											: step === currentStep
											? "bg-white border-2 border-primary text-primary"
											: "bg-muted text-muted-foreground"
									)}
								>
									{step < currentStep ? (
										<CheckCircle2 className="h-6 w-6" />
									) : (
										getStepIcon(step)
									)}
								</div>
								<span
									className={cn(
										"mt-2 text-sm font-medium",
										step === currentStep
											? "text-primary"
											: "text-muted-foreground"
									)}
								>
									{getStepTitle(step)}
								</span>

								{/* Connector line */}
								{step < 3 && (
									<div className="absolute top-6 left-[calc(100%+0.5rem)] w-[calc(100%-2rem)] h-0.5 bg-muted">
										<div
											className="h-full bg-primary transition-all duration-500 ease-in-out"
											style={{
												width: step < currentStep ? "100%" : "0%",
											}}
										/>
									</div>
								)}
							</div>
						))}
					</div>

					{/* Progress bar */}
					<div className="w-full h-1.5 bg-muted rounded-full mt-6 overflow-hidden">
						<motion.div
							className="h-full bg-primary"
							initial={{ width: `${calculateProgress() - 33}%` }}
							animate={{ width: `${calculateProgress()}%` }}
							transition={{ duration: 0.5, ease: "easeInOut" }}
						/>
					</div>
				</div>

				{/* Help tip */}
				<div
					className="relative px-6 py-3 bg-blue-50 border-b border-blue-100 cursor-pointer"
					onClick={() => setShowHelpTip(!showHelpTip)}
				>
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<Info className="h-4 w-4 text-blue-500" />
							<span className="text-sm font-medium text-blue-700">
								Need help with this step?
							</span>
						</div>
						<Button
							variant="ghost"
							size="sm"
							className="h-6 px-2 text-blue-500"
						>
							{showHelpTip ? "Hide tip" : "Show tip"}
						</Button>
					</div>

					<AnimatePresence>
						{showHelpTip && (
							<motion.div
								initial={{ height: 0, opacity: 0 }}
								animate={{ height: "auto", opacity: 1 }}
								exit={{ height: 0, opacity: 0 }}
								transition={{ duration: 0.3 }}
								className="overflow-hidden"
							>
								<p className="text-sm text-blue-600 mt-2 pl-6">
									{getHelpTip()}
								</p>
							</motion.div>
						)}
					</AnimatePresence>
				</div>

				{/* Form content */}
				<div className="p-6">
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)}>
							<AnimatePresence mode="wait">
								<motion.div
									key={currentStep}
									initial={{ opacity: 0, x: 20 }}
									animate={{ opacity: 1, x: 0 }}
									exit={{ opacity: 0, x: -20 }}
									transition={{ duration: 0.3 }}
								>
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
									{currentStep === 4 && (
										<div className="flex flex-col items-center justify-center py-12 text-center">
											<div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
												<CheckCircle2 className="h-8 w-8 text-green-600" />
											</div>
											<h3 className="text-xl font-semibold mb-2">
												Registration Submitted!
											</h3>
											<p className="text-muted-foreground mb-6 max-w-md">
												Your A2P 10DLC registration has been submitted
												successfully. We'll notify you once it's approved.
											</p>
											<Button
												type="button"
												onClick={onRegistrationComplete}
												className="gap-2"
											>
												View Registration Status
												<ArrowRight className="h-4 w-4" />
											</Button>
										</div>
									)}
								</motion.div>
							</AnimatePresence>
						</form>
					</Form>
				</div>

				{/* Navigation buttons for mobile */}
				{currentStep > 1 && currentStep < 4 && (
					<div className="p-4 border-t bg-muted/20 md:hidden">
						<div className="flex justify-between gap-4">
							<Button
								type="button"
								variant="outline"
								onClick={handlePreviousStep}
								className="flex-1"
								disabled={currentStep === 1}
							>
								<ArrowLeft className="h-4 w-4 mr-2" />
								Back
							</Button>

							{currentStep < 3 ? (
								<Button
									type="button"
									onClick={handleNextStep}
									className="flex-1"
								>
									Next
									<ArrowRight className="h-4 w-4 ml-2" />
								</Button>
							) : (
								<Button
									type="button"
									onClick={form.handleSubmit(onSubmit)}
									className="flex-1"
									disabled={isSubmitting}
								>
									{isSubmitting ? "Submitting..." : "Submit Registration"}
								</Button>
							)}
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
