import * as z from 'zod';

export enum LeadsPageElementTypeEnum {
  Image = 'Image',
  Header = 'Header',
  Form = 'Form',
  Reviews = 'Reviews',
  FAQ = 'FAQ',
  Video = 'Video',
  Footer = 'Footer',
}

export const ImageElementConfigSchema = z.object({
  imageURL: z.string().optional(),
  imageFile: z.string().optional(),
  alt: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

export const HeaderElementConfigSchema = z.object({
  title: z.string().max(120, 'Title must be 120 characters or less').optional(),
  subtitle: z.string().max(250, 'Subtitle must be 250 characters or less').optional(),
  showLogo: z.boolean().optional(),
  logo: z.object({
    logoFile: z.string().optional().nullable(),
    logoUrl: z.string().optional(),
    logoText: z.string().max(30, 'Logo text must be 30 characters or less').optional(),
  }),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional(),
});

export const FormElementConfigSchema = z.object({
  formId: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  thankyouContent: z.object({
    title: z.string(),
    description: z.string(),
    buttonText: z.string(),
  }),
});

export const ReviewsElementConfigSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  averageRatingDisplay: z.string().optional(),
  reviewCountDisplay: z.string().optional(),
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
  title: z.string().optional(),
  subtitle: z.string().optional(),
  supportHeading: z.string().optional(),
  supportButtonLabel: z.string().optional(),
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
  videoFile: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  thumbnailFile: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  autoplay: z.boolean().optional(),
});

export const FooterElementConfigSchema = z.object({
  logoSrc: z.string().optional(),
  logoFile: z.string().optional(),
  showLogo: z.boolean().optional(),
  companyName: z.string().optional(),
  companyDescriptionText: z.string().optional(),
  links: z
    .array(
      z.object({
        label: z.string(),
        url: z.string(),
      }),
    )
    .optional(),
  showTerms: z.boolean().optional(),
  cookiePolicyUrl: z.string().optional(),
  termsUrl: z.string().optional(),
  showPrivacy: z.boolean().optional(),
  showCookiePolicy: z.boolean().optional(),
  privacyUrl: z.string().optional(),
  email: z
    .object({
      label: z.string(),
      emailAddress: z.string(),
    })
    .optional(),
  phone: z
    .object({
      label: z.string(),
      phoneNumber: z.string(),
    })
    .optional(),
  copyrightText: z.string().optional(),
  securityDisclaimerText: z.string().optional(),
});

export const ElementSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Image),
    config: ImageElementConfigSchema,
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Header),
    config: HeaderElementConfigSchema,
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Form),
    config: FormElementConfigSchema,
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Reviews),
    config: ReviewsElementConfigSchema,
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.FAQ),
    config: FAQElementConfigSchema,
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Video),
    config: VideoElementConfigSchema,
  }),
  z.object({
    id: z.string(),
    type: z.literal(LeadsPageElementTypeEnum.Footer),
    config: FooterElementConfigSchema,
  }),
]);

const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const LeadsPageSlugSchema = z.object({
  slug: z.string().min(1, 'Slug is required').regex(SLUG_REGEX, {
    message: 'Use only lowercase letters, numbers, and dashes',
  }),

  pageName: z.string().min(1, 'Page name is required'),

  description: z.string().optional(),

  elements: z.array(ElementSchema).optional().default([]),

  seo: z
    .object({
      title: z.string().max(60, 'SEO title must be 60 characters or less').optional(),
      description: z.string().max(160, 'SEO description must be 160 characters or less').optional(),
      keywords: z.array(z.string()).optional(),
    })
    .optional(),

  settings: z
    .object({
      customDomain: z.string().optional(),
      favicon: z.string().optional(),
      analytics: z
        .object({
          googleAnalytics: z.string().optional(),
          facebookPixel: z.string().optional(),
        })
        .optional(),
    })
    .optional(),

  theme: z
    .object({
      primaryColor: z.string().optional(),
      secondaryColor: z.string().optional(),
      backgroundColor: z.string().optional(),
      textColor: z.string().optional(),
      fontFamily: z.string().optional(),
    })
    .optional(),
});

export const LeadsPageFormSchema = z.object({
  title: z.string().min(2).max(100),
  description: z.string().optional(),
  seo: z
    .object({
      title: z.string().max(60, 'SEO title must be 60 characters or less').optional(),
      description: z.string().max(160, 'SEO description must be 160 characters or less').optional(),
      keywords: z.array(z.string()).optional(),
    })
    .optional(),
  theme: z
    .object({
      primaryColor: z.string().optional(),
      secondaryColor: z.string().optional(),
      backgroundColor: z.string().optional(),
      textColor: z.string().optional(),
      fontFamily: z.string().optional(),
    })
    .optional(),
  elements: z.array(ElementSchema).default([]),
  subpages: z.array(LeadsPageSlugSchema).default([]),
});

// Type exports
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

export type LeadsPageSlug = { id: string } & z.infer<typeof LeadsPageSlugSchema>;
