export interface GenerateCopyRequest {
   elementType: string;
   elementConfig: ElementConfig;
   context?: string;
   specificField?: string;
   isRegenerateRequest?: boolean;
}

export interface GenerateCopyResponse {
   suggestions: CopySuggestions | CopyGenerationError;
   contextSource: 'brand-promise' | 'onboarding' | 'none';
   processingTimeMs: number;
}

export interface CopyGenerationError {
   error: string;
   rawResponse?: string;
}

export interface GenerateSubpageCopyRequest {
   subpageId?: string;
   leadPageId?: string;
   subpageData?: {
      id: string;
      slug: string;
      pageName: string;
      description?: string;
      elements: Array<{
         id: string;
         type: string;
         config: any;
         position?: any;
         styles?: any;
      }>;
      seo?: any;
      settings?: any;
      theme?: any;
   };
   context: string;
}

export interface GenerateSubpageCopyResponse {
   subpage: {
      id: string;
      slug: string;
      pageName: string;
      description?: string;
      elements: Array<{
         id: string;
         type: string;
         config: any;
         position: any;
         styles: any;
      }>;
      seo: any;
      settings: any;
      theme: any;
   };
   contextSource: 'brand-promise' | 'onboarding' | 'none';
   processingTimeMs: number;
   elementsUpdated: number;
}

export type ElementConfig =
   | HeaderElementConfig
   | FormElementConfig
   | ImageElementConfig
   | VideoElementConfig
   | ReviewsElementConfig
   | FAQElementConfig
   | FooterElementConfig;

export interface HeaderElementConfig {
   logo?: {
      logoFile?: string | null;
      logoUrl?: string;
      logoText?: string;
   };
   title?: string;
   subtitle?: string;
   showLogo?: boolean;
   backgroundColor?: string;
   textColor?: string;
}

export interface FormElementConfig {
   formId?: string;
   title?: string;
   description?: string;
   buttonText?: string;
   buttonColor?: string;
   backgroundColor?: string;
   textColor?: string;
}

export interface ImageElementConfig {
   imageURL?: string;
   imageFile?: string;
   alt?: string;
   width?: number;
   height?: number;
}

export interface VideoElementConfig {
   videoURL?: string;
   videoFile?: string;
   title?: string;
   description?: string;
   autoplay?: boolean;
   controls?: boolean;
   width?: number;
   height?: number;
}

export interface ReviewsElementConfig {
   reviews?: Review[];
   title?: string;
   showRating?: boolean;
   backgroundColor?: string;
   textColor?: string;
}

export interface Review {
   id: string;
   name: string;
   rating: number;
   comment: string;
   avatar?: string;
   company?: string;
}

export interface FAQElementConfig {
   faqs?: FAQ[];
   title?: string;
   backgroundColor?: string;
   textColor?: string;
}

export interface FAQ {
   id: string;
   question: string;
   answer: string;
}

export interface FooterElementConfig {
   companyName?: string;
   description?: string;
   links?: FooterLink[];
   socialLinks?: SocialLink[];
   backgroundColor?: string;
   textColor?: string;
}

export interface FooterLink {
   text: string;
   url: string;
}

export interface SocialLink {
   platform: string;
   url: string;
}

export type CopySuggestions =
   | HeaderCopySuggestions
   | FormCopySuggestions
   | ImageCopySuggestions
   | VideoCopySuggestions
   | ReviewsCopySuggestions
   | FAQCopySuggestions
   | FooterCopySuggestions;

export interface HeaderCopySuggestions {
   title?: string[];
   subtitle?: string[];
   logo?: {
      logoText?: string[];
   };
}

export interface FormCopySuggestions {
   title?: string[];
   description?: string[];
   buttonText?: string[];
}

export interface ImageCopySuggestions {
   alt?: string[];
}

export interface VideoCopySuggestions {
   title?: string[];
   description?: string[];
}

export interface ReviewsCopySuggestions {
   title?: string[];
   reviews?: Review[];
}

export interface FAQCopySuggestions {
   title?: string[];
   faqs?: FAQ[];
}

export interface FooterCopySuggestions {
   companyName?: string[];
   description?: string[];
   links?: FooterLink[];
}

export interface GenerateElementCopyDirectRequest {
   elementId?: string;
   leadPageId?: string;
   subpageId?: string;
   elementData: {
      id: string;
      type: string;
      config: any;
      position?: any;
      styles?: any;
   };
   context: string;
}

export interface GenerateElementCopyDirectResponse {
   element: {
      id: string;
      type: string;
      config: any;
      position?: any;
      styles?: any;
   };
   contextSource: 'brand-promise' | 'onboarding' | 'none';
   processingTimeMs: number;
} 