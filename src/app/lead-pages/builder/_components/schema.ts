import * as z from 'zod';
import { LeadsPageElementTypeEnum } from '@/interfaces/leads-page';

export const ImageElementConfigSchema = z.object({
  src: z.string().optional(),
  alt: z.string().optional(),
  uploadType: z.enum(['upload', 'generate', 'stock']).optional(),
  stockKeywords: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

export const HeaderElementConfigSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  showLogo: z.boolean().optional(),
  logoSrc: z.string().optional(),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional(),
});

export const FormElementConfigSchema = z.object({
  formId: z.string().optional(),
  useDefaultForm: z.boolean().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
});

export const ReviewsElementConfigSchema = z.object({
  reviews: z
    .array(
      z.object({
        name: z.string(),
        rating: z.number(),
        comment: z.string(),
        avatar: z.string().optional(),
      }),
    )
    .optional(),
  showAvatars: z.boolean().optional(),
  displayStyle: z.enum(['grid', 'carousel']).optional(),
});

export const FAQElementConfigSchema = z.object({
  headerText: z.string().optional(),
  questions: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      }),
    )
    .optional(),
});

export const VideoElementConfigSchema = z.object({
  videoUrl: z.string().optional(),
  thumbnail: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  autoplay: z.boolean().optional(),
});

export const FooterElementConfigSchema = z.object({
  companyName: z.string().optional(),
  links: z
    .array(
      z.object({
        label: z.string(),
        url: z.string(),
      }),
    )
    .optional(),
  showTerms: z.boolean().optional(),
  termsUrl: z.string().optional(),
  showPrivacy: z.boolean().optional(),
  privacyUrl: z.string().optional(),
});

export const ElementSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Image),
    config: ImageElementConfigSchema.optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Header),
    config: HeaderElementConfigSchema.optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Form),
    config: FormElementConfigSchema.optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Reviews),
    config: ReviewsElementConfigSchema.optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.FAQ),
    config: FAQElementConfigSchema.optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Video),
    config: VideoElementConfigSchema.optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Footer),
    config: FooterElementConfigSchema.optional(),
  }),
]);

export const LeadPageFormSchema = z.object({
  title: z.string().min(2).max(100),
  description: z.string().optional(),
  elements: z.array(ElementSchema).default([]),
});
