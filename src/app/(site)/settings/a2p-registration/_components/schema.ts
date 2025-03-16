import * as z from "zod";

// Profile Needs Schema
export const profileNeedsSchema = z.object({
   isUSOrCanadaBusiness: z.boolean().default(false),
   hasTaxId: z.boolean().optional(),
   isSecondaryProfile: z.boolean().optional(),
});

// Business Details Schema
export const customerProfileSchema = z.object({
   legalBusinessName: z.string().min(1, "Legal business name is required"),
   businessIdentity: z.enum([
      "DIRECT_CUSTOMER",
      "ISV_RESELLER_PARTNER",
      "DONT_KNOW"
   ]),
   businessType: z.string().min(1, "Business type is required"),
   registrationIdType: z.string().min(1, "Registration ID type is required"),
   // Make registration number conditionally required
   registrationNumber: z.string().optional(),
   businessIndustry: z.string().min(1, "Business industry is required"),
   website: z.string().url("Please enter a valid URL").min(1, "Website is required"),
   businessRegions: z.array(z.string()).min(1, "At least one business region is required"),
});

// Business Details Schema
export const businessDetailsSchema = z.object({
   businessName: z.string().min(1, "Business name is required"),
   businessType: z.string().min(1, "Business type is required"),
   registrationIdType: z.string().min(1, "Registration ID type is required"),
   registrationNumber: z.string().optional(),
});

// Business Address Schema
export const businessAddressSchema = z.object({
   street: z.string().min(1, "Street address is required"),
   city: z.string().min(1, "City is required"),
   state: z.string().min(1, "State is required"),
   postalCode: z.string().min(1, "Postal code is required"),
   country: z.string().min(1, "Country is required"),
});

// Brand Registration Schema
export const brandRegistrationSchema = z.object({
   brandName: z.string().min(1, "Brand name is required"),
   brandType: z.enum(["PRIVATE", "PUBLIC", "GOVERNMENT", "NON_PROFIT", "SOLE_PROPRIETOR"]),
   brandRelationship: z.enum(["DIRECT", "INDIRECT"]),
   brandVertical: z.string().min(1, "Brand vertical is required"),
});

// Campaign Registration Schema
export const campaignRegistrationSchema = z.object({
   campaignName: z.string().min(1, "Campaign name is required"),
   useCase: z.enum([
      "ACCOUNT_NOTIFICATION",
      "CUSTOMER_CARE",
      "DELIVERY_NOTIFICATION",
      "FRAUD_ALERT",
      "HIGHER_EDUCATION",
      "MARKETING",
      "MIXED",
      "POLLING_AND_VOTING",
      "PUBLIC_SERVICE_ANNOUNCEMENT",
   ]),
   messageFlow: z.enum(["1WAY", "2WAY"]),
   helpMessage: z.string().min(1, "Help message is required"),
   optOutKeywords: z.string().min(1, "Opt-out keywords are required"),
   optInKeywords: z.string().min(1, "Opt-in keywords are required"),
   optInProcess: z.enum(["DOUBLE_OPT_IN", "SINGLE_OPT_IN", "NO_OPT_IN"]),
   optInConfirmationMessage: z.string().min(1, "Opt-in confirmation message is required"),
   ageGated: z.boolean().default(false),
   directLending: z.boolean().default(false),
   subscriberOptin: z.boolean().default(false),
   subscriberOptout: z.boolean().default(false),
   subscriberHelp: z.boolean().default(false),
   sample1: z.string().min(1, "Sample message 1 is required"),
   sample2: z.string().min(1, "Sample message 2 is required"),
});

// Combined Schema for the entire form
export const a2pRegistrationSchema = z.object({
   profileNeeds: profileNeedsSchema,
   customerProfile: customerProfileSchema,
   businessAddress: businessAddressSchema,
   brandRegistration: brandRegistrationSchema,
   campaignRegistration: campaignRegistrationSchema,
});

export type ProfileNeedsFormValues = z.infer<typeof profileNeedsSchema>;
export type CustomerProfileFormValues = z.infer<typeof customerProfileSchema>;
export type BusinessAddressFormValues = z.infer<typeof businessAddressSchema>;
export type BrandRegistrationFormValues = z.infer<typeof brandRegistrationSchema>;
export type CampaignRegistrationFormValues = z.infer<typeof campaignRegistrationSchema>;
export type A2PRegistrationFormValues = z.infer<typeof a2pRegistrationSchema>; 