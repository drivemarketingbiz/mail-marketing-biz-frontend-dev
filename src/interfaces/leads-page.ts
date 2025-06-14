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
  ElementSchema,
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

export type LeadsPageElement =
  | {
      id: string;
      type: LeadsPageElementTypeEnum.Image;
      config?: ImageElementConfig;
    }
  | {
      id: string;
      type: LeadsPageElementTypeEnum.Header;
      config?: HeaderElementConfig;
    }
  | {
      id: string;
      type: LeadsPageElementTypeEnum.Form;
      config?: FormElementConfig;
    }
  | {
      id: string;
      type: LeadsPageElementTypeEnum.Reviews;
      config?: ReviewsElementConfig;
    }
  | {
      id: string;
      type: LeadsPageElementTypeEnum.FAQ;
      config?: FAQElementConfig;
    }
  | {
      id: string;
      type: LeadsPageElementTypeEnum.Video;
      config?: VideoElementConfig;
    }
  | {
      id: string;
      type: LeadsPageElementTypeEnum.Footer;
      config?: FooterElementConfig;
    };

export type LeadPage = { id: string } & z.infer<typeof LeadPageFormSchema>;
