import { useCallback, useEffect } from 'react';
import { useForm, UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { LeadsPageElement, LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import {
  LeadsPageFormSchema,
  HeaderElementConfigSchema,
  FormElementConfigSchema,
  ImageElementConfigSchema,
  VideoElementConfigSchema,
  ReviewsElementConfigSchema,
  FAQElementConfigSchema,
  FooterElementConfigSchema,
} from '@/app/lead-pages/builder/schemas/leads-page';

import { Form } from '@/components/ui/form';
import { ScrollArea } from '@/components/ui/scroll-area';

import {
  HeaderElementFormFields,
  FormElementFormFields,
  ImageElementFormFields,
  VideoElementFormFields,
  ReviewsElementFormFields,
  FaqElementFormFields,
  FooterElementFormFields,
} from './element-editor/form-fields';

import ElementEditorHeader from './element-editor/element-editor-header';

const elementEditorMap = {
  [LeadsPageElementTypeEnum.Header]: {
    schema: HeaderElementConfigSchema,
    Component: HeaderElementFormFields,
  },
  [LeadsPageElementTypeEnum.Form]: {
    schema: FormElementConfigSchema,
    Component: FormElementFormFields,
  },
  [LeadsPageElementTypeEnum.Image]: {
    schema: ImageElementConfigSchema,
    Component: ImageElementFormFields,
  },
  [LeadsPageElementTypeEnum.Video]: {
    schema: VideoElementConfigSchema,
    Component: VideoElementFormFields,
  },
  [LeadsPageElementTypeEnum.Reviews]: {
    schema: ReviewsElementConfigSchema,
    Component: ReviewsElementFormFields,
  },
  [LeadsPageElementTypeEnum.FAQ]: {
    schema: FAQElementConfigSchema,
    Component: FaqElementFormFields,
  },
  [LeadsPageElementTypeEnum.Footer]: {
    schema: FooterElementConfigSchema,
    Component: FooterElementFormFields,
  },
} as const;

interface Props {
  editingElement: LeadsPageElement;
  form: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
  onClose: () => void;
  selectedPage: string;
}

const ElementEditor: React.FC<Props> = ({ editingElement, form: parentForm, onClose, selectedPage }) => {
  const { schema, Component } = elementEditorMap[editingElement.type];

  const editingElementForm = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: editingElement.config,
  });

  const updateParentForm = useCallback(
    (config: any) => {
      if (selectedPage === 'Main Page') {
        // Update main page elements
        const elements = parentForm.getValues('elements') || [];
        const updatedElements = elements.map((el) => (el.id === editingElement.id ? { ...el, config } : el));
        parentForm.setValue('elements', updatedElements, { shouldDirty: true });
      } else {
        // Update subpage elements
        const subpages = parentForm.getValues('subpages') || [];
        const updatedSubpages = subpages.map((subpage) => {
          if (subpage.pageName === selectedPage) {
            const updatedElements = (subpage.elements || []).map((el) =>
              el.id === editingElement.id ? { ...el, config } : el,
            );
            return { ...subpage, elements: updatedElements };
          }
          return subpage;
        });
        parentForm.setValue('subpages', updatedSubpages, { shouldDirty: true });
      }
    },
    [editingElement.id, parentForm, selectedPage],
  );

  // Subscribe to form changes but debounce updates
  useEffect(() => {
    const subscription = editingElementForm.watch((values) => {
      // Use requestAnimationFrame to debounce updates
      requestAnimationFrame(() => {
        updateParentForm(values);
      });
    });
    return () => subscription.unsubscribe();
  }, [editingElementForm, updateParentForm]);

  if (!elementEditorMap[editingElement.type]) {
    return <div>No configuration available for this element type.</div>;
  }

  return (
    <div className="w-[320px] bg-background border-r border-border/30 flex flex-col h-full">
      <ElementEditorHeader title={`Edit ${editingElement.type}`} onCancel={onClose} />
      <ScrollArea className="flex flex-1">
        <div className="p-4 pb-20">
          <Form {...editingElementForm}>
            <div className="space-y-4">
              <Component form={editingElementForm as any} />
            </div>
          </Form>
        </div>
      </ScrollArea>
    </div>
  );
};

export default ElementEditor;
