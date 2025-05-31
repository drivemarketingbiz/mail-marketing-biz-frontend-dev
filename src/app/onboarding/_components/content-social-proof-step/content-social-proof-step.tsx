"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { useApiMutation } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";

import ProgressIndicator from "../progress-indicator";
import PhotosFormStep from "./photos-form-step";
import ReviewsFormStep from "./reviews-form-step";

import {
	ContentSocialProofFormData,
	ProductPhotos,
	ReviewInfo,
	ProductPhoto,
	questions,
} from "./content-social-proof-types";
import { OnboardingSteps } from "@/enums";

interface ContentSocialProofStepProps {
	onStepChange?: (step: string) => void;
}

const ContentSocialProofStep: React.FC<ContentSocialProofStepProps> = ({
	onStepChange,
}) => {
	const showErrorToast = useErrorToast();

	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [formData, setFormData] = useState<ContentSocialProofFormData>({
		photos: {
			photos: [],
			hasPhotos: true,
		},
		reviews: {
			platform: "",
			url: "",
			customPlatform: "",
		},
	});

	const { mutate: saveContentSocialProof, isPending: isSaving } =
		useApiMutation<
			Response<any>,
			{
				photos: ProductPhotos;
				reviews: ReviewInfo;
			},
			{}
		>(() => "/onboarding/content-social-proof", "PUT", {
			onSuccess: () => {
				if (onStepChange) {
					onStepChange(OnboardingSteps.TECHNICAL_SETUP);
				}
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const currentQuestion = questions[currentQuestionIndex];

	const getCurrentValue = () => {
		if (currentQuestion.id === "photos") {
			// Valid if they have photos or explicitly said they don't have any
			return (
				formData.photos.photos.length > 0 || formData.photos.hasPhotos === false
			);
		}
		if (currentQuestion.id === "reviews") {
			// Valid if they have selected a platform and entered a URL
			// For "other" platform, also need custom platform name
			const basicInfoComplete =
				formData.reviews.platform &&
				formData.reviews.url &&
				(formData.reviews.platform !== "other" ||
					formData.reviews.customPlatform);

			// They can proceed if they have the basic info filled out
			// (reviews fetching is optional - they might want to save without fetching)
			return basicInfoComplete;
		}
		return false;
	};

	const currentValue = getCurrentValue();

	const handlePhotosChange = (
		field: keyof ProductPhotos,
		value: ProductPhoto[] | boolean
	) => {
		setFormData((prev) => ({
			...prev,
			photos: {
				...prev.photos,
				[field]: value,
			},
		}));
	};

	const handleReviewsChange = (field: keyof ReviewInfo, value: any) => {
		setFormData((prev) => ({
			...prev,
			reviews: {
				...prev.reviews,
				[field]: value,
			},
		}));
	};

	const addPhoto = (photo: ProductPhoto) => {
		setFormData((prev) => ({
			...prev,
			photos: {
				...prev.photos,
				photos: [...prev.photos.photos, photo],
			},
		}));
	};

	const removePhoto = (photoId: string) => {
		setFormData((prev) => ({
			...prev,
			photos: {
				...prev.photos,
				photos: prev.photos.photos.filter((photo) => photo.id !== photoId),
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
		console.log(
			"Saving content social proof data and continuing to technical setup",
			formData
		);
		saveContentSocialProof({
			params: {},
			body: {
				photos: formData.photos,
				reviews: formData.reviews,
			},
		});
	};

	const canProceed = Boolean(currentValue);

	const getNextButtonText = () => {
		if (currentQuestionIndex === questions.length - 1) {
			return isSaving ? "Saving..." : "Save & Continue to Technical Setup";
		}
		return "Continue";
	};

	const renderCurrentStep = () => {
		switch (currentQuestion.type) {
			case "photos":
				return (
					<PhotosFormStep
						formData={formData.photos}
						onPhotosChange={handlePhotosChange}
						onAddPhoto={addPhoto}
						onRemovePhoto={removePhoto}
					/>
				);
			case "reviews":
				return (
					<ReviewsFormStep
						formData={formData.reviews}
						onReviewsChange={handleReviewsChange}
					/>
				);
			default:
				return null;
		}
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
							{getNextButtonText()}
							<ChevronRight className="w-4 h-4" />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ContentSocialProofStep;
