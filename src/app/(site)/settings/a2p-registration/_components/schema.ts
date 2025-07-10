import * as z from "zod";

// Profile Needs Schema
export const profileNeedsSchema = z.object({
   isUSOrCanadaBusiness: z.boolean().default(false),
   hasTaxId: z.boolean().optional(),
   isSecondaryProfile: z.boolean().default(true),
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
   // Make registration number conditionally required with proper format validation
   registrationNumber: z.string()
      .refine(val => !val || /^\d{2}-\d{7}$/.test(val), {
         message: "EIN must be in the format XX-XXXXXXX (e.g., 12-3456789)"
      })
      .optional(),
   businessIndustry: z.string().min(1, "Business industry is required"),
   website: z.string().optional().refine(
      (val) => !val || val.trim() === "" || z.string().url().safeParse(val).success,
      "Please enter a valid URL"
   ),
   businessRegions: z.array(z.string()).min(1, "At least one business region is required"),
});

// Business Details Schema
export const businessDetailsSchema = z.object({
   profileName: z.string().min(1, "Profile name is required"),
   firstName: z.string().min(1, "First name is required"),
   lastName: z.string().min(1, "Last name is required"),
   businessEmail: z.string().email("Please enter a valid email address").min(1, "Business email is required"),
   countryCode: z.string().min(1, "Country code is required"),
   businessPhoneNumber: z.string().min(10, "Please enter a valid phone number"),
});

// Business Address Schema
export const businessAddressSchema = z.object({
   country: z.string().min(1, "Country is required"),
   streetAddress: z.string().min(1, "Street address is required"),
   streetAddressLine2: z.string().optional(),
   city: z.string().min(1, "City is required"),
   stateProvinceRegion: z.string().min(1, "State/Province/Region is required"),
   postalZipCode: z.string().min(1, "Postal/Zip code is required"),
});

// Brand Registration Schema
export const brandRegistrationSchema = z.object({
   companyType: z.enum(["Private", "Public", "US Non Profit", "US Government"]),
   brandType: z.enum(["Low-Volume Standard Brand", "Standard"]),
});

// Campaign Registration Schema
export const campaignRegistrationSchema = z.object({
   campaignUseCase: z.string().min(1, "Campaign use case is required"),
   campaignDescription: z.string().min(1, "Campaign description is required").max(2048, "Description cannot exceed 2048 characters"),
   sampleMessage1: z.string().min(1, "Sample message is required"),
   sampleMessage2: z.string().min(1, "Sample message is required"),
   sampleMessage3: z.string().min(1, "Sample message is required"),
   sampleMessage4: z.string().optional(),
   sampleMessage5: z.string().optional(),
   includeEmbeddedLinks: z.boolean().default(false),
   includePhoneNumbers: z.boolean().default(false),
   includeDirectLending: z.boolean().default(false),
   includeAgeGatedContent: z.boolean().default(false),
   optInMethod: z.string().min(1, "Opt-in method is required").max(2048, "Opt-in method cannot exceed 2048 characters"),
   optInKeywords: z.string().optional(),
   optInMessage: z.string().optional(),
});

// Combined Schema for the entire form
export const a2pRegistrationSchema = z.object({
   profileNeeds: profileNeedsSchema,
   customerProfile: customerProfileSchema,
   businessDetails: businessDetailsSchema,
   businessAddress: businessAddressSchema,
   brandRegistration: brandRegistrationSchema.optional(),
   campaignRegistration: campaignRegistrationSchema.optional(),
});

export type ProfileNeedsFormValues = z.infer<typeof profileNeedsSchema>;
export type CustomerProfileFormValues = z.infer<typeof customerProfileSchema>;
export type BusinessDetailsFormValues = z.infer<typeof businessDetailsSchema>;
export type BusinessAddressFormValues = z.infer<typeof businessAddressSchema>;
export type BrandRegistrationFormValues = z.infer<typeof brandRegistrationSchema>;
export type CampaignRegistrationFormValues = z.infer<typeof campaignRegistrationSchema>;
export type A2PRegistrationFormValues = z.infer<typeof a2pRegistrationSchema>; 