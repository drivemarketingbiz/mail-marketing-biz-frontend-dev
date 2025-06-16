import { useCallback, useEffect, useRef } from 'react';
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
} from './schema';

import { Form } from '@/components/ui/form';
import { ScrollArea } from '@/components/ui/scroll-area';

import { shallowEqual } from '@/lib/utils';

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
import ElementEditorFormActionButtons from './element-editor/element-editor-form-action-buttons';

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
}

const ElementEditor: React.FC<Props> = ({ editingElement, form: parentForm, onClose }) => {
  const { schema, Component } = elementEditorMap[editingElement.type];

  const preEditElementConfigRef = useRef(editingElement.config); // Save config before edits

  const editingElementForm = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: editingElement.config,
  });

  const updateParentForm = useCallback(
    (config: any) => {
      const elements = parentForm.getValues('elements') || [];
      const updatedElements = elements.map((el) => (el.id === editingElement.id ? { ...el, config } : el));
      parentForm.setValue('elements', updatedElements);
    },
    [editingElement.id, parentForm],
  );

  const onCancel = useCallback(() => {
    const preEditConfig: any = preEditElementConfigRef.current;
    const elements = parentForm.getValues('elements') || [];

    let shouldUpdate = false;

    const updatedElements = elements.map((el) => {
      if (el.id === editingElement.id) {
        if (!shallowEqual(el.config, preEditConfig)) {
          shouldUpdate = true;
          return { ...el, config: preEditConfig };
        }
      }
      return el;
    });

    if (shouldUpdate) {
      parentForm.setValue('elements', updatedElements);
    }

    onClose?.();
  }, [editingElement.id, onClose, parentForm]);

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
      <ElementEditorHeader title={`Edit ${editingElement.type}`} onCancel={onCancel} />
      <ScrollArea className="flex flex-1">
        <div className="p-4 pb-20">
          <Form {...editingElementForm}>
            <div className="space-y-4">
              <Component form={editingElementForm as any} />
            </div>
            <ElementEditorFormActionButtons onSave={onClose} onCancel={onCancel} />
          </Form>
        </div>
      </ScrollArea>
    </div>
  );
};

export default ElementEditor;
