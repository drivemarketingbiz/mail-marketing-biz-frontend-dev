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
    defaultValues: {
      elements: [],
    },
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

  console.log('selectedElement', selectedElement);

  const onDragEnd = useCallback(
    (result: DropResult<string>) => {
      const { source, destination, draggableId } = result;
      if (!destination) return;

      const elements = Array.from(form.getValues('elements'));

      const isDraggingFromSidebar = source.droppableId === 'SIDEBAR';
      const isDroppingToCanvas = destination.droppableId === 'CANVAS';

      // Case 1: Dragging from sidebar → add new element
      if (isDraggingFromSidebar && isDroppingToCanvas) {
        const newElement = {
          id: crypto.randomUUID(),
          type: draggableId,
        };
        elements.splice(destination.index, 0, newElement);
        form.setValue('elements', elements);

        return;
      }

      // Case 2: Reordering within canvas
      if (source.droppableId === 'CANVAS' && destination.droppableId === 'CANVAS') {
        const [moved] = elements.splice(source.index, 1);
        elements.splice(destination.index, 0, moved);
        form.setValue('elements', elements);
      }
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
          />
        </DragDropContext>
      </LeadPageBuilderLayout>
    </div>
  );
};

export default LeadPageBuilderWorkspace;
