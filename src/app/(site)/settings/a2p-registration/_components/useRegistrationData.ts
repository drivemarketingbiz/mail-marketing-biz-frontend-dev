"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { useApiQuery } from "@/hooks/useApi";
import { AxiosError } from "axios";
import { Response } from "@/interfaces/response";
import { A2PRegistrationResponse } from "@/interfaces/a2p-registration";
import { A2PRegistrationFormValues } from "./schema";
import { A2P_REGISTRATION_API } from "./a2pConstants";
import { ToastFunction } from "./toastTypes";

export function useRegistrationData() {
   const [currentStep, setCurrentStep] = useState(0);
   const [formData, setFormData] = useState<Partial<A2PRegistrationFormValues>>({});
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

   const handleStepClick = (stepIndex: number) => {
      // Only allow going back to previous steps or current step
      if (stepIndex <= currentStep) {
         setCurrentStep(stepIndex);
      }
   };

   const handleBack = () => {
      setCurrentStep((prev) => Math.max(0, prev - 1));
   };

   return {
      currentStep,
      setCurrentStep,
      formData,
      setFormData,
      registrationData,
      isLoadingRegistration,
      refetchRegistrationData,
      handleStepClick,
      handleBack,
      toast: toast as ToastFunction,
   };
} 