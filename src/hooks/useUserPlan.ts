"use client";

import { useApiQuery } from "./useApi";
import { Response } from "@/interfaces/response";
import { SubscriptionWithPlan } from "@/interfaces/billing";

export function useUserPlan() {
   const { data: subscriptionData, isLoading } = useApiQuery<Response<SubscriptionWithPlan>>(
      ["subscription"],
      "/billing/subscription"
   );

   const isFreePlan = subscriptionData?.data?.plan?.type === 'free';
   const plan = subscriptionData?.data?.plan;
   const subscription = subscriptionData?.data?.subscription;

   return {
      isFreePlan,
      isLoading,
      plan,
      subscription,
      planType: plan?.type || 'free'
   };
} 