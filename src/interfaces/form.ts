export interface FormResponse {
   embedCode: string;
   popupCode: string;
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
   type: 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'calendar' | 'address';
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
      isLink?: boolean;
      linkUrl?: string;
      linkTarget?: '_blank' | '_self';
      requireCountry?: boolean;
      requireState?: boolean;
      requireZip?: boolean;
      showStreet2?: boolean;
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
   showTitle?: boolean;
   description?: string;
   popup?: {
      enabled: boolean;
      delay: number;
   };
   trackingPixels?: {
      [stepNumber: string]: string;
   };
   confirmationTrackingPixel?: string;
   textReminders?: Array<{
      id: string;
      timing: {
         value: number;
         unit: 'minutes' | 'hours' | 'days';
         type: 'before';
      };
      message: string;
      enabled: boolean;
   }>;
}

export interface FormEmbedSettingsResponse {
   allowedDomains: string[];
   customCss?: string;
   honeypot?: string[];
}