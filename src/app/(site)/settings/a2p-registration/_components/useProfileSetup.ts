"use client";

import { useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { A2PRegistrationResponse } from "@/interfaces/a2p-registration";
import {
   A2PRegistrationFormValues,
   ProfileNeedsFormValues,
   CustomerProfileFormValues,
   BusinessDetailsFormValues,
   BusinessAddressFormValues,
} from "./schema";
import {
   PROFILE_NEEDS_API,
   CUSTOMER_PROFILE_API,
   BUSINESS_DETAILS_API,
   BUSINESS_ADDRESS_API,
   REVIEW_SUBMIT_API,
} from "./a2pConstants";
import { ToastFunction } from "./toastTypes";

interface UseProfileSetupProps {
   setCurrentStep: (step: number) => void;
   setFormData: React.Dispatch<React.SetStateAction<Partial<A2PRegistrationFormValues>>>;
   refetchRegistrationData: () => void;
   toast: ToastFunction;
}

export function useProfileSetup({
   setCurrentStep,
   setFormData,
   refetchRegistrationData,
   toast,
}: UseProfileSetupProps) {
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

   return {
      saveProfileNeeds,
      isSavingProfileNeeds,
      saveCustomerProfile,
      isSavingCustomerProfile,
      saveBusinessDetails,
      isSavingBusinessDetails,
      saveBusinessAddress,
      isSavingBusinessAddress,
      submitForReview,
      isSubmittingForReview,
      handleProfileNeedsSubmit,
      handleCustomerProfileSubmit,
      handleBusinessDetailsSubmit,
      handleBusinessAddressSubmit,
      handleReviewSubmit,
   };
} 