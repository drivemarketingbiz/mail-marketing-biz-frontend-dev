export interface TransformationGeneratedOptionsDto {
   transformations: string[];
   processingTimeMs: number;
   timestamp: string;
}

export interface TimelineGeneratedOptionsDto {
   timeframes: string[];
   milestones: string[];
   processingTimeMs: number;
   timestamp: string;
}

export interface ServiceBenefitsGeneratedOptionsDto {
   benefits: string[];
   processingTimeMs: number;
   timestamp: string;
}

export interface GenerateTransformationOptionsRequest {
   problemsData: {
      selectedProblems: string[];
      additionalDetails: string;
   };
   serviceContext: {
      serviceCategory: string;
      specificService: string;
      additionalDetails: string;
   };
   targetAudienceContext: {
      ageRange: string;
      interests: string[];
      incomeLevel: string;
      location: string;
      businessType: string;
      additionalDetails: string;
   };
   customContext?: string;
}

export interface GenerateTimelineOptionsRequest {
   problemsData: {
      selectedProblems: string[];
      additionalDetails: string;
   };
   serviceContext: {
      serviceCategory: string;
      specificService: string;
      additionalDetails: string;
   };
   targetAudienceContext: {
      ageRange: string;
      interests: string[];
      incomeLevel: string;
      location: string;
      businessType: string;
      additionalDetails: string;
   };
   customContext?: string;
}

export interface GenerateServiceBenefitsOptionsRequest {
   problemsData: {
      selectedProblems: string[];
      additionalDetails: string;
   };
   serviceContext: {
      serviceCategory: string;
      specificService: string;
      additionalDetails: string;
   };
   targetAudienceContext: {
      ageRange: string;
      interests: string[];
      incomeLevel: string;
      location: string;
      businessType: string;
      additionalDetails: string;
   };
   customContext?: string;
} 