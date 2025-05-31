export interface WebsiteInfo {
   websiteUrl: string;
   hasWebsite: boolean;
}

export interface ServiceBenefits {
   benefits: string[];
   additionalDetails: string;
}

export interface WebsiteBenefitsFormData {
   website: WebsiteInfo;
   benefits: ServiceBenefits;
}

export interface Question {
   id: string;
   question: string;
   subtitle?: string;
   type: "website" | "benefits";
   placeholder?: string;
}

export const questions: Question[] = [
   {
      id: "website",
      question: "What's your website?",
      subtitle: "We'll use this to understand your current online presence",
      type: "website",
      placeholder: "https://yourwebsite.com"
   },
   {
      id: "benefits",
      question: "What are the top 3 benefits of your service?",
      subtitle: "Help us understand what makes your service valuable to customers",
      type: "benefits"
   }
]; 