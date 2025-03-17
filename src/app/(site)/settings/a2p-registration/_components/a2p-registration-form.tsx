"use client";

import { useState, useEffect } from "react";
import { Step, Stepper } from "./stepper";
import { ProfileNeedsForm } from "./profile-needs-form";
import { CustomerDetailsForm } from "./customer-details-form";
import { BusinessDetailsForm } from "./business-details-form";
import { BusinessAddressForm } from "./business-address-form";
import { ReviewSubmitForm } from "./review-submit-form";
import { BrandRegistrationForm } from "./brand-registration-form";
import {
	A2PRegistrationFormValues,
	ProfileNeedsFormValues,
	CustomerProfileFormValues,
	BusinessDetailsFormValues,
	BusinessAddressFormValues,
	BrandRegistrationFormValues,
} from "./schema";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { AxiosError } from "axios";
import { Response } from "@/interfaces/response";
import { Button } from "@/components/ui/button";

interface A2PRegistrationResponse {
	id: string;
	isProfileNeedsCompleted: boolean;
	isCustomerProfileCompleted: boolean;
	isBusinessDetailsCompleted: boolean;
	isBusinessAddressCompleted: boolean;
	isReviewSubmitCompleted: boolean;
	isBrandRegistrationCompleted: boolean;
	isCampaignRegistrationCompleted: boolean;
	profileNeedsData?: ProfileNeedsFormValues;
	customerProfileData?: CustomerProfileFormValues;
	businessDetailsData?: BusinessDetailsFormValues;
	businessAddressData?: BusinessAddressFormValues;
	brandRegistrationData?: BrandRegistrationFormValues;
	twilioCustomerProfileSid?: string;
	status: string;
	createdAt: string;
	updatedAt: string;
}

const steps: Step[] = [
	{
		id: "profile-needs",
		name: "Profile needs",
	},
	{
		id: "customer-profile",
		name: "Customer Profile",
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

const A2P_REGISTRATION_API = "/settings/a2p-registration";
const PROFILE_NEEDS_API = `${A2P_REGISTRATION_API}/profile-needs`;
const CUSTOMER_PROFILE_API = `${A2P_REGISTRATION_API}/customer-profile`;
const BUSINESS_DETAILS_API = `${A2P_REGISTRATION_API}/business-details`;
const BUSINESS_ADDRESS_API = `${A2P_REGISTRATION_API}/business-address`;
const REVIEW_SUBMIT_API = `${A2P_REGISTRATION_API}/review-submit`;
const BRAND_REGISTRATION_API = `${A2P_REGISTRATION_API}/brand-registration`;

export default function A2PRegistrationForm() {
	const [currentStep, setCurrentStep] = useState(0);
	const [formData, setFormData] = useState<Partial<A2PRegistrationFormValues>>(
		{}
	);
	const { toast } = useToast();

	const {
		data: registrationData,
		isLoading: isLoadingRegistration,
		refetch: refetchRegistrationData,
	} = useApiQuery<Response<A2PRegistrationResponse>, AxiosError>(
		"a2p-registration",
		A2P_REGISTRATION_API,
		{
			refetchOnWindowFocus: false,
			retry: 1,
		}
	);

	// Update form data when registration data is fetched
	useEffect(() => {
		if (registrationData && registrationData.data) {
			console.log("Registration data loaded:", registrationData);

			// Update form data with backend data
			const updatedFormData: Partial<A2PRegistrationFormValues> = {};

			if (registrationData.data.profileNeedsData) {
				updatedFormData.profileNeeds = registrationData.data.profileNeedsData;
			}

			if (registrationData.data.customerProfileData) {
				updatedFormData.customerProfile =
					registrationData.data.customerProfileData;
			}

			if (registrationData.data.businessDetailsData) {
				updatedFormData.businessDetails =
					registrationData.data.businessDetailsData;
			}

			if (registrationData.data.businessAddressData) {
				updatedFormData.businessAddress =
					registrationData.data.businessAddressData;
			}

			if (registrationData.data.brandRegistrationData) {
				updatedFormData.brandRegistration =
					registrationData.data.brandRegistrationData;
			}

			setFormData(updatedFormData);

			if (registrationData.data.isReviewSubmitCompleted) {
				setCurrentStep(5); // Brand Registration step
			} else if (registrationData.data.isBusinessAddressCompleted) {
				setCurrentStep(4); // Review and Submit step
			} else if (registrationData.data.isBusinessDetailsCompleted) {
				setCurrentStep(3); // Business Address step
			} else if (registrationData.data.isCustomerProfileCompleted) {
				setCurrentStep(2); // Business Details step
			} else if (registrationData.data.isProfileNeedsCompleted) {
				setCurrentStep(1); // Customer Profile step
			}
		}
	}, [registrationData]);

	// Save profile needs mutation
	const { mutate: saveProfileNeeds, isPending: isSavingProfileNeeds } =
		useApiMutation<
			Response<A2PRegistrationResponse>,
			ProfileNeedsFormValues,
			void
		>(PROFILE_NEEDS_API, "POST", {
			onSuccess: (response) => {
				console.log("Profile needs saved:", response);
				const data = response.data;

				// Save form data locally
				setFormData((prev) => ({
					...prev,
					profileNeeds: data.profileNeedsData,
				}));

				// Move to the next step
				setCurrentStep(1);

				// Refetch registration data to ensure we have the latest state
				refetchRegistrationData();

				toast({
					title: "Profile Needs Saved",
					description: "Your profile needs have been saved successfully.",
					variant: "default",
				});
			},
			onError: (error) => {
				console.error("Error saving profile needs:", error);

				// Show a more specific error message if available
				let errorMessage = "Failed to save profile needs. Please try again.";
				if (
					error.response?.data &&
					typeof error.response.data === "object" &&
					"message" in error.response.data
				) {
					errorMessage = error.response.data.message as string;
				}

				toast({
					title: "Error",
					description: errorMessage,
					variant: "destructive",
				});
			},
		});

	// Save customer profile mutation
	const { mutate: saveCustomerProfile, isPending: isSavingCustomerProfile } =
		useApiMutation<
			Response<A2PRegistrationResponse>,
			CustomerProfileFormValues,
			void
		>(CUSTOMER_PROFILE_API, "POST", {
			onSuccess: (response) => {
				console.log("Customer profile saved:", response);
				const data = response.data;

				// Save form data locally and update completion status
				setFormData((prev) => ({
					...prev,
					customerProfile: data.customerProfileData,
				}));

				// Move to the next step
				setCurrentStep(2);

				// Refetch registration data to ensure we have the latest state
				refetchRegistrationData();

				toast({
					title: "Customer Profile Saved",
					description:
						"Your customer profile has been saved and your Twilio customer profile has been created.",
					variant: "default",
				});
			},
			onError: (error) => {
				console.error("Error saving customer profile:", error);

				// Show a more specific error message if available
				let errorMessage = "Failed to save customer profile. Please try again.";
				if (
					error.response?.data &&
					typeof error.response.data === "object" &&
					"message" in error.response.data
				) {
					errorMessage = error.response.data.message as string;
				}

				toast({
					title: "Error",
					description: errorMessage,
					variant: "destructive",
				});
			},
		});

	// Save business details mutation
	const { mutate: saveBusinessDetails, isPending: isSavingBusinessDetails } =
		useApiMutation<
			Response<A2PRegistrationResponse>,
			BusinessDetailsFormValues,
			void
		>(BUSINESS_DETAILS_API, "POST", {
			onSuccess: (response) => {
				console.log("Business details saved:", response);
				const data = response.data;

				// Save form data locally
				setFormData((prev) => ({
					...prev,
					businessDetails: data.businessDetailsData,
				}));

				// Move to the next step
				setCurrentStep(3);

				// Refetch registration data to ensure we have the latest state
				refetchRegistrationData();

				toast({
					title: "Business Details Saved",
					description: "Your business details have been saved successfully.",
					variant: "default",
				});
			},
			onError: (error) => {
				console.error("Error saving business details:", error);

				// Show a more specific error message if available
				let errorMessage = "Failed to save business details. Please try again.";
				if (
					error.response?.data &&
					typeof error.response.data === "object" &&
					"message" in error.response.data
				) {
					errorMessage = error.response.data.message as string;
				}

				toast({
					title: "Error",
					description: errorMessage,
					variant: "destructive",
				});
			},
		});

	// Save business address mutation
	const { mutate: saveBusinessAddress, isPending: isSavingBusinessAddress } =
		useApiMutation<
			Response<A2PRegistrationResponse>,
			BusinessAddressFormValues,
			void
		>(BUSINESS_ADDRESS_API, "POST", {
			onSuccess: (response) => {
				console.log("Business address saved:", response);
				const data = response.data;

				// Save form data locally
				setFormData((prev) => ({
					...prev,
					businessAddress: data.businessAddressData,
				}));

				// Move to the next step
				setCurrentStep(4);

				// Refetch registration data to ensure we have the latest state
				refetchRegistrationData();

				toast({
					title: "Business Address Saved",
					description: "Your business address has been saved successfully.",
					variant: "default",
				});
			},
			onError: (error) => {
				console.error("Error saving business address:", error);

				// Show a more specific error message if available
				let errorMessage = "Failed to save business address. Please try again.";
				if (
					error.response?.data &&
					typeof error.response.data === "object" &&
					"message" in error.response.data
				) {
					errorMessage = error.response.data.message as string;
				}

				toast({
					title: "Error",
					description: errorMessage,
					variant: "destructive",
				});
			},
		});

	// Submit for review mutation
	const { mutate: submitForReview, isPending: isSubmittingForReview } =
		useApiMutation<Response<A2PRegistrationResponse>, void, void>(
			REVIEW_SUBMIT_API,
			"POST",
			{
				onSuccess: (response) => {
					console.log("Submitted for review:", response);
					const data = response.data;

					// Update local state
					setFormData((prev) => ({
						...prev,
					}));

					// Move to the next step
					setCurrentStep(5);

					// Refetch registration data to ensure we have the latest state
					refetchRegistrationData();

					toast({
						title: "Submitted for Review",
						description:
							"Your A2P registration has been submitted for review. You can now proceed to register your brand.",
						variant: "default",
					});
				},
				onError: (error) => {
					console.error("Error submitting for review:", error);

					// Show a more specific error message if available
					let errorMessage = "Failed to submit for review. Please try again.";
					if (
						error.response?.data &&
						typeof error.response.data === "object" &&
						"message" in error.response.data
					) {
						errorMessage = error.response.data.message as string;
					}

					toast({
						title: "Error",
						description: errorMessage,
						variant: "destructive",
					});
				},
			}
		);

	// Brand Registration mutation
	const {
		mutate: saveBrandRegistration,
		isPending: isSavingBrandRegistration,
	} = useApiMutation<
		Response<A2PRegistrationResponse>,
		BrandRegistrationFormValues,
		void
	>(BRAND_REGISTRATION_API, "POST", {
		onSuccess: (response) => {
			console.log("Brand registration saved:", response);
			const data = response.data;

			// Save form data locally
			setFormData((prev) => ({
				...prev,
				brandRegistration: data.brandRegistrationData,
			}));

			// Move to the next step
			setCurrentStep(6);

			// Refetch registration data to ensure we have the latest state
			refetchRegistrationData();

			toast({
				title: "Brand Registration Submitted",
				description:
					"Your brand has been registered successfully. You can now proceed to campaign registration.",
				variant: "default",
			});
		},
		onError: (error) => {
			console.error("Error saving brand registration:", error);

			// Show a more specific error message if available
			let errorMessage = "Failed to register brand. Please try again.";
			if (
				error.response?.data &&
				typeof error.response.data === "object" &&
				"message" in error.response.data
			) {
				errorMessage = error.response.data.message as string;
			}

			toast({
				title: "Error",
				description: errorMessage,
				variant: "destructive",
			});
		},
	});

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

		// Update local form data immediately to prevent "complete previous step" message
		setFormData((prev) => ({
			...prev,
			profileNeeds: data,
		}));

		// Save profile needs data to backend
		saveProfileNeeds({ params: undefined, body: data });
	};

	const handleCustomerProfileSubmit = (data: CustomerProfileFormValues) => {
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

		// Update local form data immediately to prevent "complete previous step" message
		setFormData((prev) => ({
			...prev,
			customerProfile: data,
		}));

		// Save business details to backend
		saveCustomerProfile({ params: undefined, body: data });
	};

	const handleBusinessDetailsSubmit = (data: BusinessDetailsFormValues) => {
		// Update local form data immediately to prevent "complete previous step" message
		setFormData((prev) => ({
			...prev,
			businessDetails: data,
		}));

		// Save business details to backend
		saveBusinessDetails({ params: undefined, body: data });
	};

	const handleBusinessAddressSubmit = (data: BusinessAddressFormValues) => {
		// Update local form data immediately to prevent "complete previous step" message
		setFormData((prev) => ({
			...prev,
			businessAddress: data,
		}));

		// Save business address to backend
		saveBusinessAddress({ params: undefined, body: data });
	};

	const handleReviewSubmit = () => {
		// Submit for review
		submitForReview({ params: undefined, body: undefined });
	};

	const handleBrandRegistrationSubmit = (data: BrandRegistrationFormValues) => {
		// Update local form data immediately
		setFormData((prev) => ({
			...prev,
			brandRegistration: data,
		}));

		// Save brand registration to backend
		saveBrandRegistration({ params: undefined, body: data });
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
		// Show loading indicator only when initially loading registration data
		if (isLoadingRegistration) {
			return (
				<Card className="p-6">
					<p className="text-center text-muted-foreground">
						Loading registration data...
					</p>
				</Card>
			);
		}

		switch (currentStep) {
			case 0:
				return (
					<ProfileNeedsForm
						defaultValues={formData.profileNeeds}
						onSubmit={handleProfileNeedsSubmit}
						isLoading={isSavingProfileNeeds}
					/>
				);
			case 1:
				// Check if we have profile needs data and it indicates US/Canada business
				if (
					!formData.profileNeeds ||
					!formData.profileNeeds.isUSOrCanadaBusiness
				) {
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
					<CustomerDetailsForm
						defaultValues={formData.customerProfile}
						onSubmit={handleCustomerProfileSubmit}
						onBack={handleBack}
						hasTaxId={formData.profileNeeds?.hasTaxId}
						isLoading={isSavingCustomerProfile}
					/>
				);
			case 2:
				// Check if we have customer profile data
				if (
					!formData.customerProfile &&
					!isSavingCustomerProfile &&
					!isSavingProfileNeeds
				) {
					return (
						<Card className="p-6">
							<p className="text-center text-muted-foreground">
								Please complete the Customer Profile step before proceeding.
							</p>
						</Card>
					);
				}
				return (
					<BusinessDetailsForm
						defaultValues={formData.businessDetails}
						onSubmit={handleBusinessDetailsSubmit}
						onBack={handleBack}
						isLoading={isSavingBusinessDetails}
						legalBusinessName={formData.customerProfile?.legalBusinessName}
					/>
				);
			case 3:
				// Check if we have business details data
				if (
					!formData.businessDetails &&
					!isSavingBusinessDetails &&
					!isSavingCustomerProfile
				) {
					return (
						<Card className="p-6">
							<p className="text-center text-muted-foreground">
								Please complete the Business Details step before proceeding.
							</p>
						</Card>
					);
				}
				return (
					<BusinessAddressForm
						defaultValues={formData.businessAddress}
						onSubmit={handleBusinessAddressSubmit}
						onBack={handleBack}
						isLoading={isSavingBusinessAddress}
					/>
				);
			case 4:
				// Check if we have business address data
				if (
					!formData.businessAddress &&
					!isSavingBusinessAddress &&
					!isSavingBusinessDetails
				) {
					return (
						<Card className="p-6">
							<p className="text-center text-muted-foreground">
								Please complete the Business Address step before proceeding.
							</p>
						</Card>
					);
				}
				return (
					<ReviewSubmitForm
						formData={formData}
						onSubmit={handleReviewSubmit}
						onBack={handleBack}
						isLoading={isSubmittingForReview}
					/>
				);
			case 5:
				// Check if review and submit is completed
				if (!registrationData?.data?.isReviewSubmitCompleted) {
					return (
						<Card className="p-6">
							<p className="text-center text-muted-foreground">
								Please complete the Review and Submit step before proceeding.
							</p>
						</Card>
					);
				}

				// If brand registration is already completed, show status
				if (registrationData?.data?.isBrandRegistrationCompleted) {
					return (
						<Card className="p-6">
							<div className="text-center space-y-4">
								<h3 className="text-lg font-semibold text-green-600">
									Brand Registration Completed
								</h3>
								<p className="text-muted-foreground">
									Your brand has been registered successfully. You can now
									proceed to campaign registration.
								</p>
								<Button onClick={() => setCurrentStep(6)}>
									Continue to Campaign Registration
								</Button>
							</div>
						</Card>
					);
				}

				return (
					<BrandRegistrationForm
						defaultValues={formData.brandRegistration}
						onSubmit={handleBrandRegistrationSubmit}
						onBack={handleBack}
						isLoading={isSavingBrandRegistration}
					/>
				);
			case 6:
				// Check if brand registration is completed
				if (!registrationData?.data?.isBrandRegistrationCompleted) {
					return (
						<Card className="p-6">
							<p className="text-center text-muted-foreground">
								Please complete the Brand Registration step before proceeding.
							</p>
						</Card>
					);
				}

				return (
					<Card className="p-6">
						<div className="text-center space-y-4">
							<h3 className="text-lg font-semibold">Campaign Registration</h3>
							<p className="text-muted-foreground">
								Your brand has been registered successfully. Campaign
								registration will be implemented in a future update.
							</p>
							<div className="flex justify-center">
								<Button variant="outline" onClick={handleBack}>
									Back to Brand Registration
								</Button>
							</div>
						</div>
					</Card>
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
