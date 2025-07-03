export interface LeadPageTheme {
   primaryColor?: string;
   secondaryColor?: string;
   backgroundColor?: string;
   textColor?: string;
   fontFamily?: string;
}

export interface RequiredLeadPageTheme {
   primaryColor: string;
   secondaryColor: string;
   backgroundColor: string;
   textColor: string;
   fontFamily?: string;
}

export interface LeadPageSEOSettings {
   title?: string;
   description?: string;
   keywords?: string[];
}

export interface LeadPageAnalyticsSettings {
   googleAnalytics?: string;
   facebookPixel?: string;
}

export interface LeadPageSettings {
   customDomain?: string;
   favicon?: string;
   analytics?: LeadPageAnalyticsSettings;
}

export interface LeadPagePosition {
   order: number;
   x?: number;
   y?: number;
   width?: string;
   height?: string;
}

export interface LeadPageElementStyles {
   [key: string]: string | number | boolean;
}

export interface CreateLeadPageElementDto {
   type: string;
   config: LeadPageElementConfig;
   position: LeadPagePosition;
   styles?: LeadPageElementStyles;
}

export interface CreateLeadPageSubpageDto {
   id: string;
   slug: string;
   pageName: string;
   description?: string;
   elements: CreateLeadPageElementDto[];
   seo?: LeadPageSEOSettings;
   settings?: LeadPageSettings;
   theme?: LeadPageTheme;
}

export interface CreateLeadPageDto {
   title: string;
   slug: string;
   description?: string;
   elements: CreateLeadPageElementDto[];
   subpages?: CreateLeadPageSubpageDto[];
   seo?: LeadPageSEOSettings;
   settings?: LeadPageSettings;
   theme: LeadPageTheme;
}

export interface UpdateLeadPageDto {
   title: string;
   slug?: string;
   description?: string;
   elements: CreateLeadPageElementDto[];
   subpages?: CreateLeadPageSubpageDto[];
   seo?: LeadPageSEOSettings;
   settings?: LeadPageSettings;
   theme: LeadPageTheme;
}

export interface LeadPageResponse {
   id: string;
   title: string;
   slug: string;
   description?: string;
   elements: LeadPageElementResponse[];
   subpages?: LeadPageSubpageResponse[];
   seo?: LeadPageSEOSettings;
   settings?: LeadPageSettings;
   theme?: LeadPageTheme;
   status: 'draft' | 'published';
}

export interface LeadPageElementResponse {
   id: string;
   type: string;
   config: LeadPageElementConfig;
   position: LeadPagePosition;
   styles?: LeadPageElementStyles;
}

export interface LeadPageSubpageResponse {
   id: string;
   slug: string;
   pageName: string;
   description?: string;
   elements: LeadPageElementResponse[];
   seo?: LeadPageSEOSettings;
   settings?: LeadPageSettings;
   theme?: LeadPageTheme;
}

export interface LeadPageFormData {
   title: string;
   description?: string;
   elements: LeadPageElementResponse[];
   subpages?: LeadPageSubpageResponse[];
   seo?: LeadPageSEOSettings;
   settings?: LeadPageSettings;
   theme?: LeadPageTheme;
}

export interface LeadPageElementConfig {
   [key: string]: string | number | boolean | object | undefined;
}

export interface LeadPageSettingsUpdateData {
   params: Record<string, unknown>;
   body: {
      title: string;
      slug: string;
      seo?: LeadPageSEOSettings;
      theme?: LeadPageTheme;
   };
}

export interface ColorPalette {
   id: string;
   name: string;
   primaryColor: string;
   secondaryColor: string;
   backgroundColor: string;
   textColor: string;
}

export interface PageSettings {
   title: string;
   slug: string;
   seoTitle: string;
   seoDescription: string;
   seoKeywords: string[];
   selectedPalette: string;
   customColors: {
      primaryColor: string;
      secondaryColor: string;
      backgroundColor: string;
      textColor: string;
   };
}

export interface LeadPageBuilderProps {
   isEditMode?: boolean;
}

export interface LeadPageWithDetails {
   id: string;
   title: string;
   slug: string;
   description?: string;
   elements: LeadPageElementResponse[];
   subpages?: LeadPageSubpageResponse[];
   seo?: LeadPageSEOSettings;
   settings?: LeadPageSettings;
   theme?: LeadPageTheme;
   status: 'draft' | 'published';
}

export interface LeadPageForm {
   title: string;
   description?: string;
   elements: LeadPageElementResponse[];
   subpages?: LeadPageSubpageResponse[];
   seo?: LeadPageSEOSettings;
   settings?: LeadPageSettings;
   theme?: LeadPageTheme;
}

export interface SubpageUpdateData {
   [key: string]: unknown;
}

export interface FormParams {
   [key: string]: unknown;
}

export interface MergeFunction {
   (target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown>;
}

export interface UpdateElementConfigFunction {
   (config: Record<string, unknown>): Record<string, unknown>;
}

export interface ElementConfigUpdate {
   [key: string]: unknown;
}

export interface SubpageData {
   id: string;
   slug: string;
   pageName: string;
   description?: string;
   elements: LeadPageElementResponse[];
   seo?: LeadPageSEOSettings;
   settings?: LeadPageSettings;
   theme?: LeadPageTheme;
}

export interface PaletteTheme {
   primaryColor?: string;
   secondaryColor?: string;
   backgroundColor?: string;
   textColor?: string;
   fontFamily?: string;
}

export interface CanvasTheme {
   primaryColor: string;
   secondaryColor: string;
   backgroundColor: string;
   textColor: string;
   fontFamily?: string;
} 