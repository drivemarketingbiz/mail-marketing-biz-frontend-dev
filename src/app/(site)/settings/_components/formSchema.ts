import * as z from "zod";

// Define the form schema
export const formSchema = z
   .object({
      // Step 1: Business Information
      businessType: z.string().min(1, "Business type is required"),
      hasEIN: z.boolean(),
      ein: z.string().optional(),
      hasSecondaryProfile: z.boolean().default(true),

      // Step 2: Business Details (always required)
      businessDetails: z
         .object({
            legalBusinessName: z.string().min(1, "Legal business name is required"),
            businessType: z.string().min(1, "Business type is required"),
            industry: z.string().min(1, "Industry is required"),
            websiteUrl: z.string().min(1, "Website URL is required"),
            regionsOfOperation: z.string().min(1, "Regions of operation is required"),
            businessAddress: z.string().min(1, "Business address is required"),
         }),

      // Authorized Representative (always required now)
      authorizedRepresentative: z
         .object({
            name: z.string().min(1, "Name is required"),
            email: z.string().email("Must be a valid email"),
            phone: z.string().min(10, "Phone number must be at least 10 digits"),
            title: z.string().min(1, "Title is required"),
         }),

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
         // Validate website URL format
         if (!data.businessDetails || !data.businessDetails.websiteUrl) {
            return false;
         }
         try {
            new URL(data.businessDetails.websiteUrl);
            return true;
         } catch (e) {
            return false;
         }
      },
      {
         message: "Must be a valid URL",
         path: ["businessDetails", "websiteUrl"],
      }
   ); 