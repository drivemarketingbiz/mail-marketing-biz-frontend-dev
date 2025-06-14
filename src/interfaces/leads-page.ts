import type { z } from 'zod';
import {
  ImageElementConfigSchema,
  HeaderElementConfigSchema,
  FormElementConfigSchema,
  ReviewsElementConfigSchema,
  FAQElementConfigSchema,
  VideoElementConfigSchema,
  FooterElementConfigSchema,
  LeadsPageFormSchema,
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

type LeadsPageImageElement = {
  id: string;
  type: LeadsPageElementTypeEnum.Image;
  config: ImageElementConfig;
};

type LeadsPageHeaderElement = {
  id: string;
  type: LeadsPageElementTypeEnum.Header;
  config: HeaderElementConfig;
};

type LeadsPageFormElement = {
  id: string;
  type: LeadsPageElementTypeEnum.Form;
  config: FormElementConfig;
};

type LeadsPageReviewsElement = {
  id: string;
  type: LeadsPageElementTypeEnum.Reviews;
  config: ReviewsElementConfig;
};

type LeadsPageFAQElement = {
  id: string;
  type: LeadsPageElementTypeEnum.FAQ;
  config: FAQElementConfig;
};

type LeadsPageVideoElement = {
  id: string;
  type: LeadsPageElementTypeEnum.Video;
  config: VideoElementConfig;
};

type LeadsPageFooterElement = {
  id: string;
  type: LeadsPageElementTypeEnum.Footer;
  config: FooterElementConfig;
};

export type LeadsPageElement =
  | LeadsPageImageElement
  | LeadsPageHeaderElement
  | LeadsPageFormElement
  | LeadsPageReviewsElement
  | LeadsPageFAQElement
  | LeadsPageVideoElement
  | LeadsPageFooterElement;

export type LeadsPage = { id: string } & z.infer<typeof LeadsPageFormSchema>;
