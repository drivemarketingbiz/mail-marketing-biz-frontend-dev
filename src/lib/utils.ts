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
    `${features.maxVerifications === -1
      ? "Unlimited"
      : features.maxVerifications
    } Email Verifications`,
    `${features.maxEmailsSent === -1
      ? "Unlimited"
      : features.maxEmailsSent
    } Email Sent Monthly`,
    `${features.maxContactLists === -1
      ? "Unlimited"
      : features.maxContactLists
    } Contact List`,
    `${features.maxDomains === -1
      ? "Unlimited"
      : features.maxDomains
    } Domain Attach`,
    `${features.maxInboxWarming === -1
      ? "Unlimited"
      : features.maxInboxWarming
    } Inbox Warmup`,
    "No charge for duplicates",
    "Export Contacts to CSV",
    ...(features.hasPremiumSupport
      ? ["Premium Support"]
      : ["Standard Support"]),
    ...(features.hasApiAccess ? ["API Access"] : []),
  ];
};

export function convertUsernamesToCsv(usernames: { username: string; name: string }[]) {
  const headers = ["Username", "Name"];
  const rows = usernames.map(user => [user.username, user.name]);

  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.map(cell => `"${cell || ""}"`).join(","))
  ].join("\n");

  return csvContent;
}

export function formatPhoneNumber(value: string): string {
  // Remove all non-digits
  const numbers = value.replace(/\D/g, "");

  // Don't format if empty
  if (!numbers) return "";

  // Format according to length
  if (numbers.length <= 3) {
    return `(${numbers}`;
  }
  if (numbers.length <= 6) {
    return `(${numbers.slice(0, 3)}) ${numbers.slice(3)}`;
  }
  return `(${numbers.slice(0, 3)}) ${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
}
