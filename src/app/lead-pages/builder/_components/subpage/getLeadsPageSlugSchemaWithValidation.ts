import { LeadsPage } from '@/interfaces/leads-page';
import { LeadsPageSlugSchema } from '../schema';

const getLeadsPageSlugSchemaWithValidation = ({ subpages: existingSubpages }: Pick<LeadsPage, 'subpages'>) =>
  LeadsPageSlugSchema.refine(
    (data) =>
      !existingSubpages.some(
        (sub) => sub.pageName.trim().toLowerCase() === data.pageName.trim().toLowerCase(),
      ),
    {
      path: ['pageName'],
      message: 'A subpage with this name already exists',
    },
  ).refine(
    (data) =>
      !existingSubpages.some((sub) => sub.slug.trim().toLowerCase() === data.slug.trim().toLowerCase()),
    {
      path: ['slug'],
      message: 'A subpage with this slug already exists',
    },
  );

export default getLeadsPageSlugSchemaWithValidation;
