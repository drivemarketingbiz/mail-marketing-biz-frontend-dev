export enum LeadsPageElementTypeEnum {
  Image = 'Image',
  Header = 'Header',
  Form = 'Form',
  Reviews = 'Reviews',
  FAQ = 'FAQ',
  Video = 'Video',
  Footer = 'Footer',
}

export interface ImageElementConfig {
  src?: string;
  alt?: string;
  uploadType?: 'upload' | 'generate' | 'stock';
  stockKeywords?: string;
  width?: number;
  height?: number;
}

export interface HeaderElementConfig {
  title?: string;
  subtitle?: string;
  showLogo?: boolean;
  logoSrc?: string;
  backgroundColor?: string;
  textColor?: string;
}

export interface FormElementConfig {
  formId?: string;
  useDefaultForm?: boolean;
  title?: string;
  description?: string;
}

export interface ReviewsElementConfig {
  reviews?: Array<{
    name: string;
    rating: number;
    comment: string;
    avatar?: string;
  }>;
  showAvatars?: boolean;
  displayStyle?: 'grid' | 'carousel';
}

export interface FAQElementConfig {
  headerText?: string;
  questions?: Array<{
    question: string;
    answer: string;
  }>;
}

export interface VideoElementConfig {
  videoUrl?: string;
  thumbnail?: string;
  title?: string;
  description?: string;
  autoplay?: boolean;
}

export interface FooterElementConfig {
  companyName?: string;
  links?: Array<{
    label: string;
    url: string;
  }>;
  showTerms?: boolean;
  termsUrl?: string;
  showPrivacy?: boolean;
  privacyUrl?: string;
}

export type LeadsPageElement = {
  id: string;
  type: LeadsPageElementTypeEnum;
  config?: ImageElementConfig | HeaderElementConfig | FormElementConfig | ReviewsElementConfig | FAQElementConfig | VideoElementConfig | FooterElementConfig;
};
