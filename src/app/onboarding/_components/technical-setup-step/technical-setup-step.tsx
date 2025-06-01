"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowLeft, CheckCircle2 } from "lucide-react";

import ProgressIndicator from "../progress-indicator";
import SMSEmailFormStep from "./sms-email-form-step";
import MetaAdsFormStep from "./meta-ads-form-step";

import {
	TechnicalSetupFormData,
	SMSEmailSetup,
	MetaAdsConnection,
	questions,
} from "./technical-setup-types";

interface TechnicalSetupStepProps {
	onStepChange?: (step: string) => void;
}

const TechnicalSetupStep: React.FC<TechnicalSetupStepProps> = ({
	onStepChange,
}) => {
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [formData, setFormData] = useState<TechnicalSetupFormData>({
		smsEmail: {
			phoneNumber: "",
			isPhoneNumberGenerated: false,
			isA2PRegistered: false,
			a2pRegistrationStatus: "in_progress",
			emailProvider: "",
			emailAddress: "",
			isEmailConnected: false,
			selectedEmailConnectionId: "",
		},
		metaAds: {
			facebookAccountId: "",
			adAccountId: "",
			isConnected: false,
			businessName: "",
			accessToken: "",
		},
	});

	const currentQuestion = questions[currentQuestionIndex];

	const getCurrentValue = () => {
		if (currentQuestion.id === "sms-email") {
			// Valid if both SMS and Email are properly configured
			const smsValid =
				(formData.smsEmail.phoneNumber ||
					formData.smsEmail.isPhoneNumberGenerated) &&
				(formData.smsEmail.a2pRegistrationStatus === "approved" ||
					formData.smsEmail.a2pRegistrationStatus === "in_progress");

			const emailValid =
				formData.smsEmail.selectedEmailConnectionId ||
				(formData.smsEmail.emailProvider &&
					((formData.smsEmail.emailProvider === "other" &&
						formData.smsEmail.emailAddress) ||
						formData.smsEmail.isEmailConnected));

			return smsValid && emailValid;
		}
		if (currentQuestion.id === "meta-ads") {
			// Valid if Meta Ads is connected
			return formData.metaAds.isConnected;
		}
		return false;
	};

	const currentValue = getCurrentValue();

	const handleSMSEmailChange = (
		field: keyof SMSEmailSetup,
		value: string | boolean
	) => {
		setFormData((prev) => ({
			...prev,
			smsEmail: {
				...prev.smsEmail,
				[field]: value,
			},
		}));
	};

	const handleMetaAdsChange = (
		field: keyof MetaAdsConnection,
		value: string | boolean
	) => {
		setFormData((prev) => ({
			...prev,
			metaAds: {
				...prev.metaAds,
				[field]: value,
			},
		}));
	};

	const handleNext = () => {
		if (currentQuestionIndex < questions.length - 1) {
			setCurrentQuestionIndex((prev) => prev + 1);
		} else {
			handleFinish();
		}
	};

	const handlePrevious = () => {
		if (currentQuestionIndex > 0) {
			setCurrentQuestionIndex((prev) => prev - 1);
		}
	};

	const handleFinish = () => {
		console.log("Onboarding completed!", formData);
		// This is the final step, so we'll show a completion message
		// In a real app, this might redirect to dashboard or trigger completion logic
		alert(
			"🎉 Onboarding completed successfully! Welcome to your marketing platform."
		);
	};

	const getNextButtonText = () => {
		if (currentQuestionIndex === questions.length - 1) {
			return "Complete Setup";
		}
		return "Continue";
	};

	const renderCurrentStep = () => {
		switch (currentQuestion.type) {
			case "sms-email":
				return (
					<SMSEmailFormStep
						formData={formData.smsEmail}
						onSMSEmailChange={handleSMSEmailChange}
					/>
				);
			case "meta-ads":
				return (
					<MetaAdsFormStep
						formData={formData.metaAds}
						onMetaAdsChange={handleMetaAdsChange}
					/>
				);
			default:
				return null;
		}
	};

	// Check if all steps are completed
	const allStepsCompleted = () => {
		const smsEmailComplete =
			(formData.smsEmail.phoneNumber ||
				formData.smsEmail.isPhoneNumberGenerated) &&
			(formData.smsEmail.a2pRegistrationStatus === "approved" ||
				formData.smsEmail.a2pRegistrationStatus === "in_progress") &&
			(formData.smsEmail.selectedEmailConnectionId ||
				(formData.smsEmail.emailProvider &&
					((formData.smsEmail.emailProvider === "other" &&
						formData.smsEmail.emailAddress) ||
						formData.smsEmail.isEmailConnected)));

		const metaAdsComplete = formData.metaAds.isConnected;

		return smsEmailComplete && metaAdsComplete;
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

					{/* Completion Status (when on last step) */}
					{currentQuestionIndex === questions.length - 1 &&
						allStepsCompleted() && (
							<div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
								<CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
								<h3 className="text-lg font-semibold text-foreground mb-2">
									All systems connected!
								</h3>
								<p className="text-muted-foreground text-sm">
									Your marketing platform is fully configured and ready to go.
								</p>
							</div>
						)}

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
							disabled={!currentValue}
							className="text-sm px-6"
						>
							{getNextButtonText()}
							{currentQuestionIndex === questions.length - 1 ? (
								<CheckCircle2 className="w-4 h-4" />
							) : (
								<ChevronRight className="w-4 h-4" />
							)}
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default TechnicalSetupStep;
