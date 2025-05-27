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

// Common benefit categories that users can select from
export const commonBenefits = [
   "Save time and money",
   "Increase productivity",
   "Improve quality of life",
   "Reduce stress and anxiety",
   "Get professional results",
   "Learn new skills",
   "Gain confidence",
   "Achieve better health",
   "Improve relationships",
   "Build stronger business",
   "Increase revenue/profits",
   "Better work-life balance",
   "Peace of mind",
   "Expert guidance and support",
   "Proven system and process",
   "Faster results than DIY",
   "Avoid costly mistakes",
   "Stay ahead of competition",
   "Build lasting success",
   "Get personalized solutions"
];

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