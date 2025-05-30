"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowLeft } from "lucide-react";

import ProgressIndicator from "../progress-indicator";
import LogoFormStep from "./logo-form-step";
import ColorsFormStep from "./colors-form-step";
import FontsFormStep from "./fonts-form-step";

import {
	BrandingFormData,
	LogoInfo,
	BrandColors,
	BrandFonts,
	questions,
} from "./branding-types";
import { OnboardingSteps } from "@/enums";

interface BrandingStepProps {
	onStepChange?: (step: string) => void;
}

const BrandingStep: React.FC<BrandingStepProps> = ({ onStepChange }) => {
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [formData, setFormData] = useState<BrandingFormData>({
		logo: {
			logoFile: null,
			logoUrl: "",
			hasLogo: true,
		},
		colors: {
			primaryColor: "",
			secondaryColor: "",
			accentColor: "",
			selectedColorPalette: "",
		},
		fonts: {
			headingFont: "",
			bodyFont: "",
			selectedFontPair: "",
		},
	});

	const currentQuestion = questions[currentQuestionIndex];

	const getCurrentValue = () => {
		if (currentQuestion.id === "logo") {
			// Valid if they have uploaded a logo or explicitly said they don't have one
			return formData.logo.logoUrl || formData.logo.hasLogo === false;
		}
		if (currentQuestion.id === "colors") {
			// Valid if they have selected a palette or have custom colors
			return (
				formData.colors.selectedColorPalette ||
				(formData.colors.primaryColor &&
					formData.colors.secondaryColor &&
					formData.colors.accentColor)
			);
		}
		if (currentQuestion.id === "fonts") {
			// Valid if they have selected a font pair
			return (
				formData.fonts.selectedFontPair &&
				formData.fonts.headingFont &&
				formData.fonts.bodyFont
			);
		}
		return false;
	};

	const currentValue = getCurrentValue();

	const handleLogoChange = (
		field: keyof LogoInfo,
		value: File | string | boolean | null
	) => {
		setFormData((prev) => ({
			...prev,
			logo: {
				...prev.logo,
				[field]: value,
			},
		}));
	};

	const handleColorsChange = (field: keyof BrandColors, value: string) => {
		setFormData((prev) => ({
			...prev,
			colors: {
				...prev.colors,
				[field]: value,
			},
		}));
	};

	const handleFontsChange = (field: keyof BrandFonts, value: string) => {
		setFormData((prev) => ({
			...prev,
			fonts: {
				...prev.fonts,
				[field]: value,
			},
		}));
	};

	const handleNext = () => {
		if (currentQuestionIndex < questions.length - 1) {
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
		console.log("Continuing to 'Building Trust & Buzz' step", formData);
		if (onStepChange) {
			onStepChange(OnboardingSteps.CONTENT_SOCIAL_PROOF);
		}
	};

	const canProceed = Boolean(currentValue);

	const getNextButtonText = () => {
		if (currentQuestionIndex === questions.length - 1) {
			return "Continue to Content & Social Proof";
		}
		return "Continue";
	};

	const renderCurrentStep = () => {
		switch (currentQuestion.type) {
			case "logo":
				return (
					<LogoFormStep
						formData={formData.logo}
						onLogoChange={handleLogoChange}
					/>
				);
			case "colors":
				return (
					<ColorsFormStep
						formData={formData.colors}
						onColorsChange={handleColorsChange}
					/>
				);
			case "fonts":
				return (
					<FontsFormStep
						formData={formData.fonts}
						onFontsChange={handleFontsChange}
					/>
				);
			default:
				return null;
		}
	};

	return (
		<div className="max-w-4xl mx-auto w-full">
			<ProgressIndicator
				currentStep={currentQuestionIndex}
				totalSteps={questions.length}
			/>

			<div className="space-y-8 w-full">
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
							disabled={!canProceed}
							className="text-sm px-6"
						>
							{getNextButtonText()}
							<ChevronRight className="w-4 h-4" />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default BrandingStep;
