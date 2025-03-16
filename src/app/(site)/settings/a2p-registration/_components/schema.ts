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
   profileName: z.string().min(1, "Profile name is required"),
   firstName: z.string().min(1, "First name is required"),
   lastName: z.string().min(1, "Last name is required"),
   businessEmail: z.string().email("Please enter a valid email address").min(1, "Business email is required"),
   countryCode: z.string().min(1, "Country code is required"),
   businessPhoneNumber: z.string().min(10, "Please enter a valid phone number"),
});

// Combined Schema for the entire form
export const a2pRegistrationSchema = z.object({
   profileNeeds: profileNeedsSchema,
   customerProfile: customerProfileSchema,
   businessDetails: businessDetailsSchema,
});

export type ProfileNeedsFormValues = z.infer<typeof profileNeedsSchema>;
export type CustomerProfileFormValues = z.infer<typeof customerProfileSchema>;
export type BusinessDetailsFormValues = z.infer<typeof businessDetailsSchema>;
export type A2PRegistrationFormValues = z.infer<typeof a2pRegistrationSchema>; 