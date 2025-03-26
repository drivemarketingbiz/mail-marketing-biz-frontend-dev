"use client";

import { useEffect } from "react";
import { useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { A2PRegistrationResponse } from "@/interfaces/a2p-registration";
import { BrandRegistrationFormValues, A2PRegistrationFormValues } from "./schema";
import { BRAND_REGISTRATION_API, BRAND_REGISTRATION_STATUS_API } from "./a2pConstants";
import { ToastFunction } from "./toastTypes";

interface UseBrandRegistrationProps {
   currentStep: number;
   setCurrentStep: (step: number) => void;
   setFormData: React.Dispatch<React.SetStateAction<Partial<A2PRegistrationFormValues>>>;
   refetchRegistrationData: () => void;
   registrationData: Response<A2PRegistrationResponse> | undefined;
   toast: ToastFunction;
}

export function useBrandRegistration({
   currentStep,
   setCurrentStep,
   setFormData,
   refetchRegistrationData,
   registrationData,
   toast,
}: UseBrandRegistrationProps) {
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
         setFormData((prev: Partial<A2PRegistrationFormValues>) => ({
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
      checkBrandRegistrationStatus,
   ]);

   const handleBrandRegistrationSubmit = (data: BrandRegistrationFormValues) => {
      const isUpdate = registrationData?.data?.isBrandRegistrationCompleted;
      saveBrandRegistration({
         params: isUpdate ? { update: true } : {},
         body: data,
      });
   };

   return {
      saveBrandRegistration,
      isSavingBrandRegistration,
      checkBrandRegistrationStatus,
      isCheckingBrandStatus,
      handleBrandRegistrationSubmit,
   };
} 