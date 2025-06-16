import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format } from 'date-fns';
import { PlanFeatures } from '@/interfaces/billing';
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date) {
  return format(date, 'MMM dd, yyyy');
}

export const getFeaturesList = (features: PlanFeatures): string[] => {
  return [
    `Collect ${features.maxEmails} Emails`,
    `${features.maxVerifications === -1 ? 'Unlimited' : features.maxVerifications} Email Verifications`,
    `${features.maxEmailsSent === -1 ? 'Unlimited' : features.maxEmailsSent} Email Sent Monthly`,
    `${features.maxContactLists === -1 ? 'Unlimited' : features.maxContactLists} Contact List`,
    `${features.maxDomains === -1 ? 'Unlimited' : features.maxDomains} Domain Attach`,
    `${features.maxInboxWarming === -1 ? 'Unlimited' : features.maxInboxWarming} Inbox Warmup`,
    'No charge for duplicates',
    'Export Contacts to CSV',
    ...(features.hasPremiumSupport ? ['Premium Support'] : ['Standard Support']),
    ...(features.hasApiAccess ? ['API Access'] : []),
  ];
};

export function convertUsernamesToCsv(usernames: { username: string; name: string }[]) {
  const headers = ['Username', 'Name'];
  const rows = usernames.map((user) => [user.username, user.name]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell || ''}"`).join(',')),
  ].join('\n');

  return csvContent;
}

export function formatPhoneNumber(value: string): string {
  // Remove all non-digits
  const numbers = value.replace(/\D/g, '');

  // Don't format if empty
  if (!numbers) return '';

  // Format according to length
  if (numbers.length <= 3) {
    return `(${numbers}`;
  }
  if (numbers.length <= 6) {
    return `(${numbers.slice(0, 3)}) ${numbers.slice(3)}`;
  }
  return `(${numbers.slice(0, 3)}) ${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
}

/**
 * Extracts a name from form submission fields or contact data, handling various field naming conventions
 */
export function extractNameFromFields(
  fields: Record<string, { value: any }> | undefined,
  contact?: { id?: string; name?: string; email?: string; phoneNumber?: string },
): string {
  // First check if we have contact data with a name
  if (contact?.name) {
    return contact.name;
  }

  if (!fields) return 'Unknown';

  // Check for various possible name field formats in order of preference
  const nameFields = [
    'Full Name',
    'FullName',
    'Name',
    'full name',
    'name',
    'First Name Last Name',
    'first name last name',
  ];

  // Try to find a matching field
  for (const fieldName of nameFields) {
    if (fields[fieldName]?.value) {
      return fields[fieldName].value.toString();
    }
  }

  // If no direct match, try to combine first name and last name fields if both exist
  if (fields['First Name']?.value && fields['Last Name']?.value) {
    return `${fields['First Name'].value} ${fields['Last Name'].value}`;
  }

  if (fields['FirstName']?.value && fields['LastName']?.value) {
    return `${fields['FirstName'].value} ${fields['LastName'].value}`;
  }

  if (fields['first name']?.value && fields['last name']?.value) {
    return `${fields['first name'].value} ${fields['last name'].value}`;
  }

  // If nothing found, return Unknown
  return 'Unknown';
}

/**
 * Extracts an email from form submission fields or contact data, handling various field naming conventions
 */
export function extractEmailFromFields(
  fields: Record<string, { value: any }> | undefined,
  contact?: { id?: string; name?: string; email?: string; phoneNumber?: string },
): string {
  // First check if we have contact data with an email
  if (contact?.email) {
    return contact.email;
  }

  if (!fields) return '';

  // Check for various possible email field formats
  const emailFields = ['Email Address', 'EmailAddress', 'Email', 'email address', 'email', 'e-mail'];

  // Try to find a matching field
  for (const fieldName of emailFields) {
    if (fields[fieldName]?.value) {
      return fields[fieldName].value.toString();
    }
  }

  return '';
}

export const shallowEqual = (obj1: any, obj2: any): boolean => {
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  if (keys1.length !== keys2.length) return false;

  return keys1.every((key) => obj1[key] === obj2[key]);
};
