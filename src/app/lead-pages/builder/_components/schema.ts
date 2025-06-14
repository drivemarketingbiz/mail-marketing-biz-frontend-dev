import * as z from 'zod';
import { LeadsPageElementTypeEnum } from '@/interfaces/leads-page';

export const LeadPageFormSchema = z.object({
  title: z.string().min(2).max(100),
  description: z.string().optional(),
  elements: z
    .array(
      z.object({
        id: z.string(),
        type: z.nativeEnum(LeadsPageElementTypeEnum),
        config: z.any().optional(),
      }),
    )
    .default([]),
});
