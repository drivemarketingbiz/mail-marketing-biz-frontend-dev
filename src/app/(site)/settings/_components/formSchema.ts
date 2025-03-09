import * as z from "zod";

// Define the form schema
export const formSchema = z
   .object({
      // Step 1: Business Information
      businessType: z.string().min(1, "Business type is required"),
      hasEIN: z.boolean(),
      ein: z.string().optional(),
      hasSecondaryProfile: z.boolean(),

      // Step 2: Business Details (only required if hasSecondaryProfile is true)
      businessDetails: z
         .object({
            legalBusinessName: z.string(),
            businessType: z.string(),
            industry: z.string(),
            websiteUrl: z.string(),
            regionsOfOperation: z.string(),
            businessAddress: z.string(),
         })
         .optional(),

      // Authorized Representative (only required if hasSecondaryProfile is true)
      authorizedRepresentative: z
         .object({
            name: z.string(),
            email: z.string(),
            phone: z.string(),
            title: z.string(),
         })
         .optional(),

      // Step 3: Campaign Information
      companyType: z.string().min(1, "Company type is required"),
      brandType: z.string().min(1, "Brand type is required"),
      campaignUseCase: z.string().min(1, "Campaign use case is required"),
      messagingService: z.string().min(1, "Messaging service is required"),
      campaignDescription: z
         .string()
         .min(20, "Campaign description must be at least 20 characters"),
      sampleMessages: z
         .array(z.string().min(1, "Sample message is required"))
         .min(3, "At least 3 sample messages are required"),
      messageContents: z.object({
         includesPhoneNumbers: z.boolean(),
         includesLinks: z.boolean(),
      }),
      endUserConsent: z
         .string()
         .min(1, "End user consent information is required"),
      optInMessage: z.string().min(1, "Opt-in message is required"),
   })
   .refine(
      (data) => {
         // Validate EIN only if hasEIN is true
         if (data.hasEIN) {
            return !!data.ein && data.ein.length > 0;
         }
         return true;
      },
      {
         message: "EIN is required when you have an EIN",
         path: ["ein"],
      }
   )
   .refine(
      (data) => {
         // Validate businessDetails only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            return (
               !!data.businessDetails &&
               !!data.businessDetails.legalBusinessName &&
               data.businessDetails.legalBusinessName.length > 0
            );
         }
         return true;
      },
      {
         message: "Legal business name is required",
         path: ["businessDetails", "legalBusinessName"],
      }
   )
   .refine(
      (data) => {
         // Validate businessDetails only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            return (
               !!data.businessDetails &&
               !!data.businessDetails.businessType &&
               data.businessDetails.businessType.length > 0
            );
         }
         return true;
      },
      {
         message: "Business type is required",
         path: ["businessDetails", "businessType"],
      }
   )
   .refine(
      (data) => {
         // Validate businessDetails only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            return (
               !!data.businessDetails &&
               !!data.businessDetails.industry &&
               data.businessDetails.industry.length > 0
            );
         }
         return true;
      },
      {
         message: "Industry is required",
         path: ["businessDetails", "industry"],
      }
   )
   .refine(
      (data) => {
         // Validate businessDetails only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            if (!data.businessDetails || !data.businessDetails.websiteUrl) {
               return false;
            }
            try {
               new URL(data.businessDetails.websiteUrl);
               return true;
            } catch (e) {
               return false;
            }
         }
         return true;
      },
      {
         message: "Must be a valid URL",
         path: ["businessDetails", "websiteUrl"],
      }
   )
   .refine(
      (data) => {
         // Validate businessDetails only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            return (
               !!data.businessDetails &&
               !!data.businessDetails.regionsOfOperation &&
               data.businessDetails.regionsOfOperation.length > 0
            );
         }
         return true;
      },
      {
         message: "Regions of operation are required",
         path: ["businessDetails", "regionsOfOperation"],
      }
   )
   .refine(
      (data) => {
         // Validate businessDetails only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            return (
               !!data.businessDetails &&
               !!data.businessDetails.businessAddress &&
               data.businessDetails.businessAddress.length > 0
            );
         }
         return true;
      },
      {
         message: "Business address is required",
         path: ["businessDetails", "businessAddress"],
      }
   )
   .refine(
      (data) => {
         // Validate authorizedRepresentative only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            return (
               !!data.authorizedRepresentative &&
               !!data.authorizedRepresentative.name &&
               data.authorizedRepresentative.name.length > 0
            );
         }
         return true;
      },
      {
         message: "Name is required",
         path: ["authorizedRepresentative", "name"],
      }
   )
   .refine(
      (data) => {
         // Validate authorizedRepresentative only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            if (
               !data.authorizedRepresentative ||
               !data.authorizedRepresentative.email
            ) {
               return false;
            }
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
               data.authorizedRepresentative.email
            );
         }
         return true;
      },
      {
         message: "Must be a valid email",
         path: ["authorizedRepresentative", "email"],
      }
   )
   .refine(
      (data) => {
         // Validate authorizedRepresentative only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            return (
               !!data.authorizedRepresentative &&
               !!data.authorizedRepresentative.phone &&
               data.authorizedRepresentative.phone.length >= 10
            );
         }
         return true;
      },
      {
         message: "Phone number must be at least 10 digits",
         path: ["authorizedRepresentative", "phone"],
      }
   )
   .refine(
      (data) => {
         // Validate authorizedRepresentative only if hasSecondaryProfile is true
         if (data.hasSecondaryProfile) {
            return (
               !!data.authorizedRepresentative &&
               !!data.authorizedRepresentative.title &&
               data.authorizedRepresentative.title.length > 0
            );
         }
         return true;
      },
      {
         message: "Title is required",
         path: ["authorizedRepresentative", "title"],
      }
   ); 