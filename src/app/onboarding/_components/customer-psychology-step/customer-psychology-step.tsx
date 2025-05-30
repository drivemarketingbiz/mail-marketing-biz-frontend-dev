"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";

import ProgressIndicator from "../progress-indicator";
import HesitationFormStep from "./hesitation-form-step";
import FirstStepFormStep from "./first-step-form-step";
import ProofFormStep from "./proof-form-step";
import ActionFormStep from "./action-form-step";
import FreeValueFormStep from "./free-value-form-step";

import {
	CustomerPsychologyFormData,
	CustomerHesitation,
	FirstStep,
	ProofGuarantees,
	CustomerAction,
	FreeValueOffer,
	customerPsychologyQuestions,
} from "./customer-psychology-types";
import { OnboardingSteps } from "@/enums";

interface CustomerPsychologyStepProps {
	onStepChange?: (step: string) => void;
}

const CustomerPsychologyStep: React.FC<CustomerPsychologyStepProps> = ({
	onStepChange,
}) => {
	const showErrorToast = useErrorToast();

	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [formData, setFormData] = useState<CustomerPsychologyFormData>({
		customerHesitation: {
			selectedHesitations: [],
			mainHesitation: "",
			howYouAddress: "",
			additionalDetails: "",
		},
		firstStep: {
			selectedSteps: [],
			mainStep: "",
			whyExciting: "",
			additionalDetails: "",
		},
		proofGuarantees: {
			selectedProofs: [],
			guarantees: [],
			successMetrics: "",
			additionalDetails: "",
		},
		customerAction: {
			preferredAction: "",
		},
		freeValue: {
			offerType: "",
			offerDetails: "",
			additionalDetails: "",
		},
	});

	// API mutation for saving customer psychology data
	const { mutate: saveCustomerPsychology, isPending: isSaving } =
		useApiMutation<
			Response<any>,
			{
				customerHesitation: CustomerHesitation;
				firstStep: FirstStep;
				proofGuarantees: ProofGuarantees;
				customerAction: CustomerAction;
				freeValue: FreeValueOffer;
			},
			{}
		>(() => "/onboarding/customer-psychology", "PUT", {
			onSuccess: () => {
				if (onStepChange) {
					onStepChange(OnboardingSteps.WEBSITE_BENEFITS);
				}
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const currentQuestion = customerPsychologyQuestions[currentQuestionIndex];

	const getCurrentValue = () => {
		if (currentQuestion.id === "customerHesitation") {
			const hesitation = formData.customerHesitation;
			return hesitation.mainHesitation && hesitation.howYouAddress;
		}
		if (currentQuestion.id === "firstStep") {
			const firstStep = formData.firstStep;
			return firstStep.mainStep && firstStep.whyExciting;
		}
		if (currentQuestion.id === "proofGuarantees") {
			return formData.proofGuarantees.successMetrics;
		}
		if (currentQuestion.id === "customerAction") {
			const action = formData.customerAction;
			return action.preferredAction;
		}
		if (currentQuestion.id === "freeValue") {
			const freeValue = formData.freeValue;
			return freeValue.offerType && freeValue.offerDetails;
		}
		return false;
	};

	const currentValue = getCurrentValue();

	// Hesitation handlers
	const handleHesitationChange = (
		field: keyof CustomerHesitation,
		value: string | string[]
	) => {
		setFormData((prev) => ({
			...prev,
			customerHesitation: {
				...prev.customerHesitation,
				[field]: value,
			},
		}));
	};

	const addHesitation = (hesitation: string) => {
		if (!formData.customerHesitation.selectedHesitations.includes(hesitation)) {
			handleHesitationChange("selectedHesitations", [
				...formData.customerHesitation.selectedHesitations,
				hesitation,
			]);
		}
	};

	const removeHesitation = (hesitation: string) => {
		handleHesitationChange(
			"selectedHesitations",
			formData.customerHesitation.selectedHesitations.filter(
				(h) => h !== hesitation
			)
		);
	};

	// First Step handlers
	const handleFirstStepChange = (
		field: keyof FirstStep,
		value: string | string[]
	) => {
		setFormData((prev) => ({
			...prev,
			firstStep: {
				...prev.firstStep,
				[field]: value,
			},
		}));
	};

	const addStep = (step: string) => {
		if (!formData.firstStep.selectedSteps.includes(step)) {
			handleFirstStepChange("selectedSteps", [
				...formData.firstStep.selectedSteps,
				step,
			]);
		}
	};

	const removeStep = (step: string) => {
		handleFirstStepChange(
			"selectedSteps",
			formData.firstStep.selectedSteps.filter((s) => s !== step)
		);
	};

	// Proof handlers
	const handleProofChange = (
		field: keyof ProofGuarantees,
		value: string | string[]
	) => {
		setFormData((prev) => ({
			...prev,
			proofGuarantees: {
				...prev.proofGuarantees,
				[field]: value,
			},
		}));
	};

	const addProof = (proof: string) => {
		if (!formData.proofGuarantees.selectedProofs.includes(proof)) {
			handleProofChange("selectedProofs", [
				...formData.proofGuarantees.selectedProofs,
				proof,
			]);
		}
	};

	const removeProof = (proof: string) => {
		handleProofChange(
			"selectedProofs",
			formData.proofGuarantees.selectedProofs.filter((p) => p !== proof)
		);
	};

	const addGuarantee = (guarantee: string) => {
		if (!formData.proofGuarantees.guarantees.includes(guarantee)) {
			handleProofChange("guarantees", [
				...formData.proofGuarantees.guarantees,
				guarantee,
			]);
		}
	};

	const removeGuarantee = (guarantee: string) => {
		handleProofChange(
			"guarantees",
			formData.proofGuarantees.guarantees.filter((g) => g !== guarantee)
		);
	};

	// Action handlers
	const handleActionChange = (field: keyof CustomerAction, value: string) => {
		setFormData((prev) => ({
			...prev,
			customerAction: {
				...prev.customerAction,
				[field]: value,
			},
		}));
	};

	// Free Value handlers
	const handleFreeValueChange = (
		field: keyof FreeValueOffer,
		value: string
	) => {
		setFormData((prev) => ({
			...prev,
			freeValue: {
				...prev.freeValue,
				[field]: value,
				...(field === "offerType" ? { offerDetails: "" } : {}),
			},
		}));
	};

	const handleNext = () => {
		if (currentQuestionIndex < customerPsychologyQuestions.length - 1) {
			setCurrentQuestionIndex((prev) => prev + 1);
		} else {
			handleContinue();
		}
	};

	const handlePrevious = () => {
		if (currentQuestionIndex > 0) {
			setCurrentQuestionIndex((prev) => prev - 1);
		}
	};

	const handleContinue = () => {
		saveCustomerPsychology({
			params: {},
			body: {
				customerHesitation: formData.customerHesitation,
				firstStep: formData.firstStep,
				proofGuarantees: formData.proofGuarantees,
				customerAction: formData.customerAction,
				freeValue: formData.freeValue,
			},
		});
	};

	const canProceed = Boolean(currentValue);

	const renderCurrentStep = () => {
		switch (currentQuestion.type) {
			case "hesitation":
				return (
					<HesitationFormStep
						formData={formData.customerHesitation}
						onHesitationChange={handleHesitationChange}
						onAddHesitation={addHesitation}
						onRemoveHesitation={removeHesitation}
					/>
				);
			case "first-step":
				return (
					<FirstStepFormStep
						formData={formData.firstStep}
						onFirstStepChange={handleFirstStepChange}
						onAddStep={addStep}
						onRemoveStep={removeStep}
					/>
				);
			case "proof":
				return (
					<ProofFormStep
						formData={formData.proofGuarantees}
						onProofChange={handleProofChange}
						onAddProof={addProof}
						onRemoveProof={removeProof}
						onAddGuarantee={addGuarantee}
						onRemoveGuarantee={removeGuarantee}
					/>
				);
			case "action":
				return (
					<ActionFormStep
						formData={formData.customerAction}
						onActionChange={handleActionChange}
					/>
				);
			case "free-value":
				return (
					<FreeValueFormStep
						formData={formData.freeValue}
						onFreeValueChange={handleFreeValueChange}
					/>
				);
			default:
				return null;
		}
	};

	return (
		<div className="max-w-4xl w-[700px] mx-auto">
			<ProgressIndicator
				currentStep={currentQuestionIndex}
				totalSteps={customerPsychologyQuestions.length}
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
							disabled={!canProceed || isSaving}
							className="text-sm px-6"
							loading={isSaving}
						>
							{isSaving
								? "Saving..."
								: currentQuestionIndex ===
								  customerPsychologyQuestions.length - 1
								? "Save & Continue to Website Benefits"
								: "Continue"}
							<ChevronRight className="w-4 h-4" />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CustomerPsychologyStep;
