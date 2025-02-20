export interface FormResponse {
   embedCode: string;
   form: FormData;
}

export interface FormData {
   id: string;
   name: string;
   elements: FormElementResponse[];
   theme: FormThemeResponse;
   settings: FormSettingsResponse;
   userId: string;
   status: 'draft' | 'published';
   publishedVersion?: number;
   publicId?: string;
   embedSettings?: FormEmbedSettingsResponse;
   createdAt: string;
   updatedAt: string;
   publishedAt?: string;
   views: number;
   totalSubmissions?: number;
   conversionRate?: number;
   contactListId?: string | null;
}

export interface FormElementResponse {
   id: string;
   type: 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'calendar';
   label: string;
   placeholder?: string;
   required: boolean;
   order: number;
   stepNumber?: number;
   settings?: {
      characterLimit?: number;
      validationPattern?: string;
      countryCode?: string;
      phoneFormat?: string;
      rows?: number;
      options?: Array<{
         label: string;
         value: string;
      }>;
      meetingDuration?: number;
      meetingDescription?: string;
      availableDays?: number[];
      availableHours?: {
         start: string;
         end: string;
      };
   };
}

export interface FormThemeResponse {
   primary: string;
   secondary: string;
}

export interface FormSettingsResponse {
   complianceMessage?: string;
   submitButtonText: string;
   successMessage: string;
   redirectUrl?: string;
   webhookUrl?: string;
}

export interface FormEmbedSettingsResponse {
   allowedDomains: string[];
   customCss?: string;
   honeypot?: string[];
}