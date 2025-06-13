import { LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import * as z from 'zod';

// 2. Create a Zod enum using values of your TS enum
export const LeadsPageElementEnum = z.enum(Object.values(LeadsPageElementTypeEnum) as [string, ...string[]]);

// 3. Use it in schema
export const LeadPageFormSchema = z.object({
  title: z.string().min(2).max(100),
  description: z.string().optional(),
  elements: z
    .array(
      z.object({
        id: z.string(),
        type: LeadsPageElementEnum,
      }),
    )
    .default([]),
});
