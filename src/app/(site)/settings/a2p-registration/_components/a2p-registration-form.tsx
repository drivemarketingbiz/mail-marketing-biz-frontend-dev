"use client";

import { useState, useEffect } from "react";
import { Step, Stepper } from "./stepper";
import { ProfileNeedsForm } from "./profile-needs-form";
import { CustomerDetailsForm } from "./customer-details-form";
import { BusinessDetailsForm } from "./business-details-form";
import { BusinessAddressForm } from "./business-address-form";
import { ReviewSubmitForm } from "./review-submit-form";
import { BrandRegistrationForm } from "./brand-registration-form";
import { CampaignRegistrationForm } from "./campaign-registration-form";
import {
	A2PRegistrationFormValues,
	ProfileNeedsFormValues,
	CustomerProfileFormValues,
	BusinessDetailsFormValues,
	BusinessAddressFormValues,
	BrandRegistrationFormValues,
	CampaignRegistrationFormValues,
} from "./schema";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { AxiosError } from "axios";
import { Response } from "@/interfaces/response";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { A2PRegistrationResponse } from "@/interfaces/a2p-registration";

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
	{
		id: "campaign-status",
		name: "Campaign Status",
	},
];

const A2P_REGISTRATION_API = "/settings/a2p-registration";
const PROFILE_NEEDS_API = `${A2P_REGISTRATION_API}/profile-needs`;
const CUSTOMER_PROFILE_API = `${A2P_REGISTRATION_API}/customer-profile`;
const BUSINESS_DETAILS_API = `${A2P_REGISTRATION_API}/business-details`;
const BUSINESS_ADDRESS_API = `${A2P_REGISTRATION_API}/business-address`;
const REVIEW_SUBMIT_API = `${A2P_REGISTRATION_API}/review-submit`;
const BRAND_REGISTRATION_API = `${A2P_REGISTRATION_API}/brand-registration`;
const BRAND_REGISTRATION_STATUS_API = `${BRAND_REGISTRATION_API}/status`;
const CAMPAIGN_REGISTRATION_API = `${A2P_REGISTRATION_API}/campaign-registration`;
const CAMPAIGN_REGISTRATION_STATUS_API = `${CAMPAIGN_REGISTRATION_API}/status`;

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

	// Load registration data when available
	useEffect(() => {
		if (registrationData?.data) {
			const data = registrationData.data;
			setFormData({
				profileNeeds: data.profileNeedsData,
				customerProfile: data.customerProfileData,
				businessDetails: data.businessDetailsData,
				businessAddress: data.businessAddressData,
				brandRegistration: data.brandRegistrationData,
				campaignRegistration: data.campaignRegistrationData,
			});

			// Set the current step based on the completion status
			if (data.isCampaignRegistrationCompleted) {
				setCurrentStep(7);
			} else if (data.isBrandRegistrationCompleted) {
				setCurrentStep(6);
			} else if (data.isReviewSubmitCompleted) {
				setCurrentStep(5);
			} else if (data.isBusinessAddressCompleted) {
				setCurrentStep(4);
			} else if (data.isBusinessDetailsCompleted) {
				setCurrentStep(3);
			} else if (data.isCustomerProfileCompleted) {
				setCurrentStep(2);
			} else if (data.isProfileNeedsCompleted) {
				setCurrentStep(1);
			} else {
				setCurrentStep(0);
			}
		}
	}, [registrationData?.data]);

	// Check brand registration status when the brand registration step is active
	useEffect(() => {
		if (
			(currentStep === 5 &&
				registrationData?.data?.isBrandRegistrationCompleted) ||
			(currentStep === 6 &&
				registrationData?.data?.brandRegistrationStatus !== "approved")
		) {
			// Initial status check when the component loads or when the step becomes active
			checkBrandRegistrationStatus({ params: undefined, body: undefined });

			// Only set up polling if status is pending
			if (registrationData?.data?.brandRegistrationStatus === "pending") {
				console.log("Setting up polling for brand registration status");
				// Check status every 30 seconds
				const intervalId = setInterval(() => {
					checkBrandRegistrationStatus({ params: undefined, body: undefined });
				}, 30000);

				// Clear interval on component unmount or step change
				return () => {
					console.log("Clearing brand registration status polling interval");
					clearInterval(intervalId);
				};
			}
		}
	}, [
		currentStep,
		registrationData?.data?.isBrandRegistrationCompleted,
		registrationData?.data?.brandRegistrationStatus,
	]);

	// Check campaign registration status when the campaign status step is active
	useEffect(() => {
		if (
			currentStep === 7 &&
			registrationData?.data?.isCampaignRegistrationCompleted &&
			registrationData?.data?.campaignRegistrationStatus === "pending"
		) {
			// Initial status check when the component loads or when the step becomes active
			checkCampaignRegistrationStatus({ params: undefined, body: undefined });

			console.log("Setting up polling for campaign registration status");
			// Check status every 30 seconds
			const intervalId = setInterval(() => {
				checkCampaignRegistrationStatus({ params: undefined, body: undefined });
			}, 30000);

			// Clear interval on component unmount or step change
			return () => {
				console.log("Clearing campaign registration status polling interval");
				clearInterval(intervalId);
			};
		}
	}, [
		currentStep,
		registrationData?.data?.isCampaignRegistrationCompleted,
		registrationData?.data?.campaignRegistrationStatus,
	]);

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
		{ update?: boolean }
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

	// Brand Registration status check
	const {
		mutate: checkBrandRegistrationStatus,
		isPending: isCheckingBrandStatus,
	} = useApiMutation<Response<A2PRegistrationResponse>, void, void>(
		BRAND_REGISTRATION_STATUS_API,
		"GET",
		{
			onSuccess: (response) => {
				console.log("Brand registration status checked:", response);

				// Refetch registration data to ensure we have the latest state
				refetchRegistrationData();

				// If the brand is approved, move to the campaign registration step
				if (response.data.brandRegistrationStatus === "approved") {
					// Update the current step to campaign registration
					setCurrentStep(6);

					toast({
						title: "Brand Registration Approved",
						description:
							"Your brand has been approved. You can now proceed to campaign registration.",
						variant: "default",
					});
				} else if (response.data.brandRegistrationStatus === "failed") {
					toast({
						title: "Brand Registration Failed",
						description:
							response.data.brandRegistrationError ||
							"Your brand registration has failed. Please try again.",
						variant: "destructive",
					});
				} else if (response.data.brandRegistrationStatus === "pending") {
					toast({
						title: "Brand Registration Pending",
						description:
							"Your brand registration is still being processed. Please check back later.",
						variant: "default",
					});
				}
			},
			onError: (error) => {
				console.error("Error checking brand registration status:", error);

				// Show a more specific error message if available
				let errorMessage =
					"Failed to check brand registration status. Please try again.";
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

	// Campaign Registration mutation
	const {
		mutate: saveCampaignRegistration,
		isPending: isSavingCampaignRegistration,
	} = useApiMutation<
		Response<A2PRegistrationResponse>,
		CampaignRegistrationFormValues,
		{ update?: boolean }
	>(CAMPAIGN_REGISTRATION_API, "POST", {
		onSuccess: (response) => {
			console.log("Campaign registration saved:", response);
			const data = response.data;

			// Save form data locally
			setFormData((prev) => ({
				...prev,
				campaignRegistration: data.campaignRegistrationData,
			}));

			// Move to the campaign status step
			setCurrentStep(7);

			// Refetch registration data to ensure we have the latest state
			refetchRegistrationData();

			toast({
				title: "Campaign Registration Submitted",
				description:
					"Your campaign has been registered successfully. You can now check the campaign status.",
				variant: "default",
			});
		},
		onError: (error) => {
			console.error("Error saving campaign registration:", error);

			// Show a more specific error message if available
			let errorMessage = "Failed to register campaign. Please try again.";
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

	// Campaign Registration status check
	const {
		mutate: checkCampaignRegistrationStatus,
		isPending: isCheckingCampaignStatus,
	} = useApiMutation<Response<A2PRegistrationResponse>, void, void>(
		CAMPAIGN_REGISTRATION_STATUS_API,
		"GET",
		{
			onSuccess: (response) => {
				console.log("Campaign registration status checked:", response);

				// Refetch registration data to ensure we have the latest state
				refetchRegistrationData();

				// If the campaign is approved, show success message
				if (response.data.campaignRegistrationStatus === "approved") {
					// Update the current step to campaign status
					setCurrentStep(7);

					toast({
						title: "Campaign Registration Approved",
						description:
							"Congratulations! Your A2P registration is now complete. You can now use your approved brand and campaign for messaging. 10DLC Phone numbers can be added to the Messaging Service.",
						variant: "default",
					});
				} else if (response.data.campaignRegistrationStatus === "failed") {
					toast({
						title: "Campaign Registration Failed",
						description:
							response.data.campaignRegistrationError ||
							"Your campaign registration has failed. Please try again.",
						variant: "destructive",
					});
				} else if (response.data.campaignRegistrationStatus === "pending") {
					toast({
						title: "Campaign Registration Pending",
						description:
							"Your campaign registration is still being processed. This typically takes 1-3 business days.",
						variant: "default",
					});
				}
			},
			onError: (error) => {
				console.error("Error checking campaign registration status:", error);

				// Show a more specific error message if available
				let errorMessage =
					"Failed to check campaign registration status. Please try again.";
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
		const isUpdate = registrationData?.data?.isBrandRegistrationCompleted;
		saveBrandRegistration({
			params: isUpdate ? { update: true } : {},
			body: data,
		});
	};

	const handleCampaignRegistrationSubmit = (
		data: CampaignRegistrationFormValues
	) => {
		const isUpdate = registrationData?.data?.isCampaignRegistrationCompleted;
		saveCampaignRegistration({
			params: isUpdate ? { update: true } : {},
			body: data,
		});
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
					const status =
						registrationData.data.brandRegistrationStatus || "pending";
					const statusColor =
						status === "approved"
							? "text-green-600"
							: status === "failed"
							? "text-red-600"
							: status === "pending"
							? "text-yellow-600"
							: "text-muted-foreground";

					const statusTitle =
						status === "failed"
							? "Brand Registration Failed"
							: "Brand Registration In Progress";

					return (
						<Card className="p-6">
							<div className="text-center space-y-4">
								<h3 className="text-xl font-semibold">{statusTitle}</h3>
								<div className="flex flex-col items-center justify-center space-y-4 py-4">
									<div
										className={`text-lg font-medium ${statusColor} capitalize flex items-center gap-2`}
									>
										{status === "pending" && (
											<svg
												className="animate-spin h-5 w-5"
												xmlns="http://www.w3.org/2000/svg"
												fill="none"
												viewBox="0 0 24 24"
											>
												<circle
													className="opacity-25"
													cx="12"
													cy="12"
													r="10"
													stroke="currentColor"
													strokeWidth="4"
												></circle>
												<path
													className="opacity-75"
													fill="currentColor"
													d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
												></path>
											</svg>
										)}
										{status === "approved" && (
											<svg
												className="h-5 w-5"
												xmlns="http://www.w3.org/2000/svg"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M5 13l4 4L19 7"
												/>
											</svg>
										)}
										{status === "failed" && (
											<svg
												className="h-5 w-5"
												xmlns="http://www.w3.org/2000/svg"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M6 18L18 6M6 6l12 12"
												/>
											</svg>
										)}
										Status: {status}
									</div>
									{status === "failed" &&
										registrationData.data.brandRegistrationError && (
											<div className="bg-red-50 border border-red-200 rounded-md p-4 max-w-md">
												<p className="text-red-600 text-sm font-medium">
													{registrationData.data.brandRegistrationError}
												</p>
											</div>
										)}
									{status === "pending" && (
										<div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 max-w-md mx-auto">
											<p className="text-yellow-700 text-sm">
												Your brand registration is being processed. This takes
												1-3 business days. Once approved, you will be able to
												proceed to campaign registration.
											</p>
										</div>
									)}
								</div>

								<div className="flex justify-center space-x-4 pt-2">
									{status === "pending" && (
										<Button
											variant="outline"
											onClick={() =>
												checkBrandRegistrationStatus({
													params: undefined,
													body: undefined,
												})
											}
											disabled={isCheckingBrandStatus}
											className="min-w-[150px]"
										>
											{isCheckingBrandStatus ? "Checking..." : "Check Status"}
										</Button>
									)}

									{status === "failed" && (
										<>
											{formData.brandRegistration &&
											typeof formData.brandRegistration === "object" &&
											formData.brandRegistration.companyType ? (
												<Button
													variant="default"
													onClick={() =>
														handleBrandRegistrationSubmit(
															formData.brandRegistration!
														)
													}
													className="min-w-[150px]"
													disabled={isSavingBrandRegistration}
												>
													{isSavingBrandRegistration
														? "Submitting..."
														: "Resubmit"}
												</Button>
											) : (
												<Button
													variant="destructive"
													onClick={() => {
														// Reset campaign registration status and go back to campaign registration form
														setFormData((prev) => ({
															...prev,
															campaignRegistration: undefined,
														}));
														setCurrentStep(6);
														refetchRegistrationData();
													}}
													className="min-w-[150px]"
												>
													Try Again
												</Button>
											)}
										</>
									)}

									<Button
										variant="outline"
										onClick={handleBack}
										className="min-w-[100px]"
									>
										Back
									</Button>
								</div>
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

				// Check if brand registration is approved
				if (registrationData?.data?.brandRegistrationStatus !== "approved") {
					const status =
						registrationData?.data?.brandRegistrationStatus || "pending";
					const statusColor =
						status === "failed" ? "text-red-600" : "text-yellow-600";

					const statusTitle =
						status === "failed"
							? "Brand Registration Failed"
							: "Brand Registration In Progress";

					return (
						<Card className="p-6">
							<div className="text-center space-y-4">
								<h3 className="text-xl font-semibold">{statusTitle}</h3>
								<div className="flex flex-col items-center justify-center space-y-4 py-4">
									<div
										className={`text-lg font-medium ${statusColor} capitalize flex items-center gap-2`}
									>
										{status === "pending" && (
											<svg
												className="animate-spin h-5 w-5"
												xmlns="http://www.w3.org/2000/svg"
												fill="none"
												viewBox="0 0 24 24"
											>
												<circle
													className="opacity-25"
													cx="12"
													cy="12"
													r="10"
													stroke="currentColor"
													strokeWidth="4"
												></circle>
												<path
													className="opacity-75"
													fill="currentColor"
													d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
												></path>
											</svg>
										)}
										{status === "approved" && (
											<svg
												className="h-5 w-5"
												xmlns="http://www.w3.org/2000/svg"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M5 13l4 4L19 7"
												/>
											</svg>
										)}
										{status === "failed" && (
											<svg
												className="h-5 w-5"
												xmlns="http://www.w3.org/2000/svg"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M6 18L18 6M6 6l12 12"
												/>
											</svg>
										)}
										Status: {status}
									</div>

									{status === "failed" &&
										registrationData.data.brandRegistrationError && (
											<div className="bg-red-50 border border-red-200 rounded-md p-4 max-w-md">
												<p className="text-red-600 text-sm font-medium">
													{registrationData.data.brandRegistrationError}
												</p>
											</div>
										)}
									{status === "pending" && (
										<div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 max-w-md mx-auto">
											<p className="text-yellow-700 text-sm">
												Your brand registration is being processed. This takes
												1-3 business days. Once approved, you will be able to
												proceed to campaign registration.
											</p>
										</div>
									)}
								</div>

								<div className="flex justify-center space-x-4 pt-2">
									{status === "pending" && (
										<Button
											variant="outline"
											onClick={() =>
												checkBrandRegistrationStatus({
													params: undefined,
													body: undefined,
												})
											}
											disabled={isCheckingBrandStatus}
											className="min-w-[150px]"
										>
											{isCheckingBrandStatus ? "Checking..." : "Check Status"}
										</Button>
									)}

									{status === "failed" && (
										<>
											{formData.campaignRegistration &&
											typeof formData.campaignRegistration === "object" &&
											formData.campaignRegistration.campaignUseCase ? (
												<Button
													variant="default"
													onClick={() =>
														handleCampaignRegistrationSubmit(
															formData.campaignRegistration!
														)
													}
													className="min-w-[150px]"
													disabled={isSavingCampaignRegistration}
												>
													{isSavingCampaignRegistration
														? "Submitting..."
														: "Resubmit"}
												</Button>
											) : (
												<Button
													variant="destructive"
													onClick={() => {
														// Reset campaign registration status and go back to campaign registration form
														setFormData((prev) => ({
															...prev,
															campaignRegistration: undefined,
														}));
														setCurrentStep(6);
														refetchRegistrationData();
													}}
													className="min-w-[150px]"
												>
													Try Again
												</Button>
											)}
										</>
									)}

									<Button
										variant="outline"
										onClick={handleBack}
										className="min-w-[100px]"
									>
										Back
									</Button>
								</div>
							</div>
						</Card>
					);
				}

				// If campaign registration is already completed, show success message
				if (registrationData?.data?.isCampaignRegistrationCompleted) {
					const campaignStatus =
						registrationData?.data?.campaignRegistrationStatus || "pending";

					return (
						<Card className="p-6">
							<div className="text-center space-y-4">
								<h3 className="text-xl font-semibold">
									Campaign Registration Complete
								</h3>
								<div className="bg-green-50 border border-green-200 rounded-md p-4 max-w-md mx-auto">
									<p className="text-green-700">
										<span className="font-medium">Congratulations!</span> Your
										campaign has been registered successfully.
									</p>
								</div>
								<p className="text-muted-foreground max-w-md mx-auto">
									{campaignStatus === "approved"
										? "Your campaign has been approved! You can now use your approved brand and campaign for messaging. 10DLC Phone numbers can be added to the Messaging Service."
										: "Your campaign registration is being processed. Please check the campaign status to see if it has been approved."}
								</p>

								<Button
									onClick={() => setCurrentStep(7)}
									className="min-w-[200px]"
								>
									Check Campaign Status
								</Button>
							</div>
						</Card>
					);
				}

				return (
					<CampaignRegistrationForm
						defaultValues={formData.campaignRegistration}
						onSubmit={handleCampaignRegistrationSubmit}
						onBack={handleBack}
						isLoading={isSavingCampaignRegistration}
						brandName={
							registrationData?.data?.customerProfileData?.legalBusinessName
						}
					/>
				);
			case 7:
				// Check if campaign registration is completed
				if (!registrationData?.data?.isCampaignRegistrationCompleted) {
					return (
						<Card className="p-6">
							<p className="text-center text-muted-foreground">
								Please complete the Campaign Registration step before
								proceeding.
							</p>
						</Card>
					);
				}

				// Display campaign status
				const campaignStatus =
					registrationData?.data?.campaignRegistrationStatus || "pending";

				return (
					<Card className="p-6">
						<div className="text-center space-y-6">
							<h3 className="text-xl font-semibold">Campaign Status</h3>

							<div className="flex flex-col items-center justify-center space-y-4">
								<div className="flex items-center flex-col space-y-2">
									<div
										className={cn(
											"px-3 py-1 rounded-full text-sm font-medium capitalize",
											{
												"bg-yellow-100 text-yellow-800":
													campaignStatus === "pending",
												"bg-green-100 text-green-800":
													campaignStatus === "approved",
												"bg-red-100 text-red-800": campaignStatus === "failed",
											}
										)}
									>
										{campaignStatus}
									</div>
									{campaignStatus === "failed" &&
										registrationData.data.campaignRegistrationError && (
											<div className="bg-red-50 border border-red-200 rounded-md p-4 max-w-md">
												<p className="text-red-600 text-sm font-medium">
													{registrationData.data.campaignRegistrationError}
												</p>
											</div>
										)}
									{campaignStatus === "pending" && (
										<div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 max-w-md">
											<p className="text-yellow-700 text-sm">
												Your campaign registration is being processed. This
												takes 1-3 business days.
											</p>
										</div>
									)}
									{campaignStatus === "approved" && (
										<div className="bg-green-50 border border-green-200 rounded-md p-4 max-w-md">
											<p className="text-green-700 text-sm">
												Your campaign has been approved! You can now use your
												approved brand and campaign for messaging.
											</p>
										</div>
									)}
								</div>

								<div className="flex items-center space-x-4 mt-6">
									{campaignStatus === "pending" && (
										<Button
											variant="outline"
											onClick={() =>
												checkCampaignRegistrationStatus({
													params: undefined,
													body: undefined,
												})
											}
											disabled={isCheckingCampaignStatus}
											className="min-w-[150px]"
										>
											{isCheckingCampaignStatus
												? "Checking..."
												: "Check Status"}
										</Button>
									)}

									{campaignStatus === "approved" && (
										<div className="bg-green-50 border border-green-200 rounded-md p-4 max-w-md">
											<p className="text-green-700 text-sm">
												Congratulations! Your A2P registration is now complete.
												You can now use your approved brand and campaign for
												messaging. 10DLC Phone numbers can be added to the
												Messaging Service.
											</p>
										</div>
									)}

									{campaignStatus === "failed" && (
										<>
											{formData.campaignRegistration &&
											typeof formData.campaignRegistration === "object" &&
											formData.campaignRegistration.campaignUseCase ? (
												<Button
													variant="default"
													onClick={() =>
														handleCampaignRegistrationSubmit(
															formData.campaignRegistration!
														)
													}
													className="min-w-[150px]"
													disabled={isSavingCampaignRegistration}
												>
													{isSavingCampaignRegistration
														? "Submitting..."
														: "Resubmit"}
												</Button>
											) : (
												<Button
													variant="destructive"
													onClick={() => {
														// Reset campaign registration status and go back to campaign registration form
														setFormData((prev) => ({
															...prev,
															campaignRegistration: undefined,
														}));
														setCurrentStep(6);
														refetchRegistrationData();
													}}
													className="min-w-[150px]"
												>
													Try Again
												</Button>
											)}
										</>
									)}
								</div>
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
