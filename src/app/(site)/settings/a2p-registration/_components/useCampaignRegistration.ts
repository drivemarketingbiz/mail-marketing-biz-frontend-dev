"use client";

import { useEffect } from "react";
import { useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { A2PRegistrationResponse } from "@/interfaces/a2p-registration";
import { CampaignRegistrationFormValues, A2PRegistrationFormValues } from "./schema";
import { CAMPAIGN_REGISTRATION_API, CAMPAIGN_REGISTRATION_STATUS_API, CAMPAIGN_RESUBMISSION_API } from "./a2pConstants";
import { ToastFunction } from "./toastTypes";

interface UseCampaignRegistrationProps {
   currentStep: number;
   setCurrentStep: (step: number) => void;
   setFormData: React.Dispatch<React.SetStateAction<Partial<A2PRegistrationFormValues>>>;
   refetchRegistrationData: () => void;
   registrationData: Response<A2PRegistrationResponse> | undefined;
   toast: ToastFunction;
}

export function useCampaignRegistration({
   currentStep,
   setCurrentStep,
   setFormData,
   refetchRegistrationData,
   registrationData,
   toast,
}: UseCampaignRegistrationProps) {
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
         setFormData((prev: Partial<A2PRegistrationFormValues>) => ({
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

   // Campaign Resubmission mutation
   const {
      mutate: resubmitCampaignRegistration,
      isPending: isResubmittingCampaign,
   } = useApiMutation<
      Response<A2PRegistrationResponse>,
      CampaignRegistrationFormValues,
      void
   >(CAMPAIGN_RESUBMISSION_API, "POST", {
      onSuccess: (response) => {
         console.log("Campaign resubmitted:", response);
         const data = response.data;

         // Save form data locally
         setFormData((prev: Partial<A2PRegistrationFormValues>) => ({
            ...prev,
            campaignRegistration: data.campaignRegistrationData,
         }));

         // Move to the campaign status step
         setCurrentStep(7);

         // Refetch registration data to ensure we have the latest state
         refetchRegistrationData();

         toast({
            title: "Campaign Resubmitted",
            description:
               "Your campaign has been resubmitted successfully. You can now check the campaign status.",
            variant: "default",
         });
      },
      onError: (error) => {
         console.error("Error resubmitting campaign:", error);

         // Show a more specific error message if available
         let errorMessage = "Failed to resubmit campaign. Please try again.";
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
                     "Your campaign registration has failed. Please review the error details and try again.",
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
      checkCampaignRegistrationStatus,
   ]);

   const handleCampaignRegistrationSubmit = (data: CampaignRegistrationFormValues) => {
      const isUpdate = registrationData?.data?.isCampaignRegistrationCompleted;

      // If we're in the status page and status is "failed", use resubmit
      if (currentStep === 7 && registrationData?.data?.campaignRegistrationStatus === "failed") {
         resubmitCampaignRegistration({
            params: undefined,
            body: data,
         });
      } else {
         // Otherwise use the regular save
         saveCampaignRegistration({
            params: isUpdate ? { update: true } : {},
            body: data,
         });
      }
   };

   return {
      saveCampaignRegistration,
      isSavingCampaignRegistration,
      resubmitCampaignRegistration,
      isResubmittingCampaign,
      checkCampaignRegistrationStatus,
      isCheckingCampaignStatus,
      handleCampaignRegistrationSubmit,
   };
} 