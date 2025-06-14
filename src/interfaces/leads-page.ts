import type { z } from 'zod';
import {
  ImageElementConfigSchema,
  HeaderElementConfigSchema,
  FormElementConfigSchema,
  ReviewsElementConfigSchema,
  FAQElementConfigSchema,
  VideoElementConfigSchema,
  FooterElementConfigSchema,
  LeadPageFormSchema,
} from '@/app/lead-pages/builder/_components/schema';

export enum LeadsPageElementTypeEnum {
  Image = 'Image',
  Header = 'Header',
  Form = 'Form',
  Reviews = 'Reviews',
  FAQ = 'FAQ',
  Video = 'Video',
  Footer = 'Footer',
}

export type ImageElementConfig = z.infer<typeof ImageElementConfigSchema>;
export type HeaderElementConfig = z.infer<typeof HeaderElementConfigSchema>;
export type FormElementConfig = z.infer<typeof FormElementConfigSchema>;
export type ReviewsElementConfig = z.infer<typeof ReviewsElementConfigSchema>;
export type FAQElementConfig = z.infer<typeof FAQElementConfigSchema>;
export type VideoElementConfig = z.infer<typeof VideoElementConfigSchema>;
export type FooterElementConfig = z.infer<typeof FooterElementConfigSchema>;

export type LeadsPageElementConfig =
  | ImageElementConfig
  | HeaderElementConfig
  | FormElementConfig
  | ReviewsElementConfig
  | FAQElementConfig
  | VideoElementConfig
  | FooterElementConfig;

export type LeadsPageElement = {
  id: string;
  type: LeadsPageElementTypeEnum;
  config: LeadsPageElementConfig;
};

export type LeadPageForm = z.infer<typeof LeadPageFormSchema>;
