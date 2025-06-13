import { z } from 'zod';

export const ScrapingSources = {
  INSTAGRAM: 'instagram',
  LINKEDIN: 'linkedin',
  TWITTER: 'twitter',
} as const;

export const OnboardingSteps = {
  BUSINESS_FOUNDATION: 'business-foundation',
  CUSTOMER_PSYCHOLOGY: 'customer-psychology',
  WEBSITE_BENEFITS: 'website-benefits',
  BRANDING: 'branding',
  CONTENT_SOCIAL_PROOF: 'content-social-proof',
  TECHNICAL_SETUP: 'technical-setup',
} as const;

// Simplified onboarding steps for quick setup
export const SimpleOnboardingSteps = {
  EMAIL_SETUP: 'email-setup',
  SMS_SETUP: 'sms-setup',
  DM_SETUP: 'dm-setup',
  COMPLETE: 'complete',
} as const;
