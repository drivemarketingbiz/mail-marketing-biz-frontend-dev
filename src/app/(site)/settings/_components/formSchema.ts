import * as z from "zod";

// Define the form schema
export const formSchema = z
   .object({
      // Step 1: Business Information
      businessType: z.string().min(1, "Please select your business location"),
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
            email: z.string().email("Must be a valid email address"),
            phone: z.string().min(10, "Phone number must be at least 10 digits"),
            title: z.string().min(1, "Title is required"),
         }),

      // Company Type (required for brand registration)
      companyType: z.string().min(1, "Please select your company type"),

      // Campaign Information (now optional - will be handled in separate form)
      brandType: z.string().optional(),
      campaignUseCase: z.string().optional(),
      messagingService: z.string().optional(),
      campaignDescription: z.string().optional(),
      sampleMessages: z.array(z.string()).optional(),
      messageContents: z
         .object({
            includesPhoneNumbers: z.boolean().optional(),
            includesLinks: z.boolean().optional(),
         })
         .optional(),
      endUserConsent: z.string().optional(),
      optInMessage: z.string().optional(),
   })
   .refine(
      (data) => {
         // Validate EIN only if hasEIN is true
         if (data.hasEIN) {
            // Basic EIN format validation (XX-XXXXXXX)
            const einPattern = /^\d{2}-\d{7}$|^\d{9}$/;
            return !!data.ein && einPattern.test(data.ein.replace(/\s/g, ''));
         }
         return true;
      },
      {
         message: "Please enter a valid EIN in the format XX-XXXXXXX or XXXXXXXXX",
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
         message: "Please enter a valid URL (e.g., https://example.com)",
         path: ["businessDetails", "websiteUrl"],
      }
   )
   .refine(
      (data) => {
         // Validate phone number format
         if (!data.authorizedRepresentative || !data.authorizedRepresentative.phone) {
            return false;
         }
         // Allow various phone formats with country code
         const phonePattern = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,4}[-\s.]?[0-9]{1,9}$/;
         return phonePattern.test(data.authorizedRepresentative.phone);
      },
      {
         message: "Please enter a valid phone number with country code (e.g., +1 555-123-4567)",
         path: ["authorizedRepresentative", "phone"],
      }
   );

// Define the campaign form schema
export const campaignFormSchema = z
   .object({
      brandType: z.string().min(1, "Please select your brand type"),
      campaignUseCase: z.string().min(1, "Please select your campaign use case"),
      messagingService: z.string().min(1, "Messaging service is required"),
      campaignDescription: z
         .string()
         .min(20, "Please provide a detailed description (at least 20 characters)"),
      sampleMessages: z
         .array(z.string().min(1, "Please provide a sample message"))
         .length(3, "Please provide all 3 sample messages"),
      messageContents: z.object({
         includesPhoneNumbers: z.boolean(),
         includesLinks: z.boolean(),
      }),
      endUserConsent: z
         .string()
         .min(10, "Please describe how you obtain user consent (at least 10 characters)"),
      optInMessage: z
         .string()
         .min(10, "Please provide your opt-in message (at least 10 characters)"),
   }); 