import { z } from 'zod';
import { LeadsPageElement, LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import {
  FAQElementConfigSchema,
  FooterElementConfigSchema,
  FormElementConfigSchema,
  HeaderElementConfigSchema,
  ImageElementConfigSchema,
  LeadsPageFormSchema,
  ReviewsElementConfigSchema,
  VideoElementConfigSchema,
} from './schema';
import { useForm, UseFormReturn } from 'react-hook-form';
import { FilePenLine } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';

interface Props {
  editingElement: LeadsPageElement;
  form: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
}

const editingElementFormSchemaMap = {
  [LeadsPageElementTypeEnum.FAQ]: FAQElementConfigSchema,
  [LeadsPageElementTypeEnum.Footer]: FooterElementConfigSchema,
  [LeadsPageElementTypeEnum.Form]: FormElementConfigSchema,
  [LeadsPageElementTypeEnum.Header]: HeaderElementConfigSchema,
  [LeadsPageElementTypeEnum.Image]: ImageElementConfigSchema,
  [LeadsPageElementTypeEnum.Reviews]: ReviewsElementConfigSchema,
  [LeadsPageElementTypeEnum.Video]: VideoElementConfigSchema,
};

const ElementEditor: React.FC<Props> = ({ editingElement }) => {
  const editingElementSchema = editingElementFormSchemaMap[editingElement.type];
  const editingElementForm = useForm<z.infer<typeof editingElementSchema>>({
    resolver: zodResolver(LeadsPageFormSchema),
  });

  return (
    <div className="w-[500px] bg-background border-r border-border/30 flex flex-col h-full">
      <div className="px-6 py-5 border-b border-border/30 bg-background">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 border border-primary/20">
            <FilePenLine className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-foreground">Edit {editingElement.type}</h3>
            <p className="text-sm text-muted-foreground">Make changes to this element’s content and layout</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElementEditor;
