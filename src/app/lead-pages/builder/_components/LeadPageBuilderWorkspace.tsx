'use client';

import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { LeadPageFormSchema } from './schema';

import LeadPageBuilderHeader from './LeadPageBuilderPageHeader';
import LeadPageElementSidebar from './LeadPageElementSidebar';
import LeadPageBuilderLayout from './LeadPageBuilderLayout';
import LeadPageCanvasArea from './LeadPageCanvasArea';

interface Props {
  isEditMode?: boolean;
}

const LeadPageBuilderWorkspace: React.FC<Props> = ({ isEditMode = false }) => {
  const [selectedElement, setSelectedElement] = useState<string | null>(null);

  const form = useForm<z.infer<typeof LeadPageFormSchema>>({
    resolver: zodResolver(LeadPageFormSchema),
  });

  const handlePreviewClick = useCallback(() => {
    console.log('Preview clicked');
  }, []);

  const handleBackgroundClick = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const target = e.target;
    if (target instanceof HTMLElement && target.getAttribute('data-droppable-area') === 'true') {
      setSelectedElement(null);
    }
  }, []);

  const submitLeadPageFormData = useCallback(() => {
    console.log('Lead Page Form submitted');
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      console.log('Element dropped:', e);
      e.preventDefault();

      const newElement = {
        id: crypto.randomUUID(),
        type: e.dataTransfer.getData('element_type'),
      };

      const currentElements = form.getValues('elements');
      form.setValue('elements', [...currentElements, newElement]);
    },
    [form],
  );

  const onDragEnd = useCallback(
    (result: DropResult<string>) => {
      console.log('Drag ended:', result);
      if (!result.destination) return;
      const elements = Array.from(form.getValues('elements'));
      const [reorderedItem] = elements.splice(result.source.index, 1);
      elements.splice(result.destination.index, 0, reorderedItem);
      form.setValue('elements', elements);
    },
    [form],
  );

  console.log('LeadPageBuilderWorkspace rendered with form values:', form.getValues());

  const handleLeadPageFormSubmission = form.handleSubmit(submitLeadPageFormData);

  return (
    <div className="flex flex-col min-h-full">
      <LeadPageBuilderHeader
        handlePreviewClick={handlePreviewClick}
        onSaveOrUpdateForm={handleLeadPageFormSubmission}
        creatingPage={false}
        updatingPage={false}
        editMode={isEditMode}
      />
      <LeadPageBuilderLayout>
        <DragDropContext onDragEnd={onDragEnd}>
          <LeadPageElementSidebar />
          <LeadPageCanvasArea
            form={form}
            handleBackgroundClick={handleBackgroundClick}
            selectedElement={selectedElement}
            setSelectedElement={setSelectedElement}
            onDrop={onDrop}
            onDragEnd={onDragEnd}
          />
        </DragDropContext>
      </LeadPageBuilderLayout>
    </div>
  );
};

export default LeadPageBuilderWorkspace;
