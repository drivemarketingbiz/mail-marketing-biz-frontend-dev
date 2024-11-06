import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns";
import { PlanFeatures } from "@/interfaces/billing";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date) {
  return format(date, "MMM dd, yyyy");
}

export const getFeaturesList = (features: PlanFeatures): string[] => {
  return [
    `Collect ${features.maxEmails} Emails`,
    `${features.maxVerifications} Email Verifications`,
    `${features.maxEmailsSent} Email Sent Monthly`,
    `${features.maxContactLists} Contact List`,
    `${features.maxDomains} Domain Attach`,
    "No charge for duplicates",
    "Export Contacts to CSV",
    ...(features.hasPremiumSupport
      ? ["Premium Support"]
      : ["Standard Support"]),
    ...(features.hasApiAccess ? ["API Access"] : []),
  ];
};