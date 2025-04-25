"use client";

import { Card } from "@/components/ui/card";
import { Stepper } from "./stepper";
import { ProfileNeedsForm } from "./profile-needs-form";
import { CustomerDetailsForm } from "./customer-details-form";
import { BusinessDetailsForm } from "./business-details-form";
import { BusinessAddressForm } from "./business-address-form";
import { ReviewSubmitForm } from "./review-submit-form";
import { BrandRegistrationForm } from "./brand-registration-form";
import { CampaignRegistrationForm } from "./campaign-registration-form";
import { BrandRegistrationStatus } from "./brandRegistrationStatus";
import { CampaignRegistrationStatus } from "./campaignRegistrationStatus";
import { steps } from "./a2pConstants";
import { useRegistrationData } from "./useRegistrationData";
import { useProfileSetup } from "./useProfileSetup";
import { useBrandRegistration } from "./useBrandRegistration";
import { useCampaignRegistration } from "./useCampaignRegistration";

export default function A2PRegistrationForm() {
	// Use the custom hooks for different parts of the form
	const {
		currentStep,
		setCurrentStep,
		formData,
		setFormData,
		registrationData,
		isLoadingRegistration,
		refetchRegistrationData,
		handleStepClick,
		handleBack,
		toast,
	} = useRegistrationData();

	const {
		isSavingProfileNeeds,
		isSavingCustomerProfile,
		isSavingBusinessDetails,
		isSavingBusinessAddress,
		isSubmittingForReview,
		handleProfileNeedsSubmit,
		handleCustomerProfileSubmit,
		handleBusinessDetailsSubmit,
		handleBusinessAddressSubmit,
		handleReviewSubmit,
	} = useProfileSetup({
		setCurrentStep,
		setFormData,
		refetchRegistrationData,
		toast,
	});

	const {
		isSavingBrandRegistration,
		isCheckingBrandStatus,
		handleBrandRegistrationSubmit,
		checkBrandRegistrationStatus,
	} = useBrandRegistration({
		currentStep,
		setCurrentStep,
		setFormData,
		refetchRegistrationData,
		registrationData,
		toast,
	});

	const {
		isSavingCampaignRegistration,
		isCheckingCampaignStatus,
		handleCampaignRegistrationSubmit,
		checkCampaignRegistrationStatus,
		isResubmittingCampaign,
	} = useCampaignRegistration({
		currentStep,
		setCurrentStep,
		setFormData,
		refetchRegistrationData,
		registrationData,
		toast,
	});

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
						<BrandRegistrationStatus
							status={
								registrationData.data.brandRegistrationStatus || "pending"
							}
							error={registrationData.data.brandRegistrationError}
							onCheckStatus={() =>
								checkBrandRegistrationStatus({
									params: undefined,
									body: undefined,
								})
							}
							isCheckingStatus={isCheckingBrandStatus}
							onBack={handleBack}
							onResubmit={handleBrandRegistrationSubmit}
							isResubmitting={isSavingBrandRegistration}
							brandRegistrationData={formData.brandRegistration}
							onTryAgain={() => {
								// Reset brand registration data and stay on the same step to return to the form
								setFormData((prev) => ({
									...prev,
									brandRegistration: undefined,
								}));
								// No need to change step since we want to show the brand registration form
								// Just refetch data to update states
								refetchRegistrationData();

								toast({
									title: "Form Reset",
									description:
										"You can now correct your brand registration information and submit again.",
									variant: "default",
								});
							}}
						/>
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
					return (
						<BrandRegistrationStatus
							status={
								registrationData.data.brandRegistrationStatus || "pending"
							}
							error={registrationData.data.brandRegistrationError}
							onCheckStatus={() =>
								checkBrandRegistrationStatus({
									params: undefined,
									body: undefined,
								})
							}
							isCheckingStatus={isCheckingBrandStatus}
							onBack={handleBack}
							onResubmit={handleBrandRegistrationSubmit}
							isResubmitting={isSavingBrandRegistration}
							brandRegistrationData={formData.brandRegistration}
							onTryAgain={() => {
								// Reset brand registration data and go back to the brand registration form
								setFormData((prev) => ({
									...prev,
									brandRegistration: undefined,
								}));
								// Go back to the brand registration step
								setCurrentStep(5);
								refetchRegistrationData();

								toast({
									title: "Form Reset",
									description:
										"You can now correct your brand registration information and submit again.",
									variant: "default",
								});
							}}
						/>
					);
				}

				// If campaign registration is already completed, show success message
				if (registrationData?.data?.isCampaignRegistrationCompleted) {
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
									{registrationData.data.campaignRegistrationStatus ===
									"approved"
										? "Your campaign has been approved! You can now use your approved brand and campaign for messaging. 10DLC Phone numbers can be added to the Messaging Service."
										: "Your campaign registration is being processed. Please check the campaign status to see if it has been approved."}
								</p>

								<button
									onClick={() => setCurrentStep(7)}
									className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground shadow h-9 px-4 py-2 text-sm font-medium min-w-[200px]"
								>
									Check Campaign Status
								</button>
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
				return (
					<CampaignRegistrationStatus
						status={
							registrationData?.data?.campaignRegistrationStatus || "pending"
						}
						error={registrationData?.data?.campaignRegistrationError}
						onCheckStatus={() =>
							checkCampaignRegistrationStatus({
								params: undefined,
								body: undefined,
							})
						}
						isCheckingStatus={isCheckingCampaignStatus}
						onResubmit={handleCampaignRegistrationSubmit}
						isResubmitting={
							isResubmittingCampaign || isSavingCampaignRegistration
						}
						campaignRegistrationData={formData.campaignRegistration}
						brandName={
							registrationData?.data?.customerProfileData?.legalBusinessName
						}
						onTryAgain={() => {
							// Reset campaign registration status and go back to campaign registration form
							setFormData((prev) => ({
								...prev,
								campaignRegistration: undefined,
							}));
							setCurrentStep(6);
							refetchRegistrationData();

							toast({
								title: "Form Reset",
								description:
									"You can now correct your campaign registration information and submit again.",
								variant: "default",
							});
						}}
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
