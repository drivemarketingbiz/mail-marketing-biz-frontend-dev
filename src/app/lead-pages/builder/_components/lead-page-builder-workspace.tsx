'use client';

import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { LeadsPageFormSchema } from './schema';

import LeadPageBuilderHeader from './lead-page-builder-page-header';
import LeadPageElementSidebar from './lead-page-element-sidebar';
import LeadPageBuilderLayout from './lead-page-builder-layout';
import LeadPageCanvasArea from './lead-page-canvas-area';
import { LeadsPageElement, LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import defaultConfigMap from './elements/default-config-map';
import ElementEditor from './element-editor';

interface Props {
  isEditMode?: boolean;
}

const LeadPageBuilderWorkspace: React.FC<Props> = ({ isEditMode = false }) => {
  const [selectedElement, setSelectedElement] = useState<LeadsPageElement | null>(null);
  const [editingElement, setEditingElement] = useState<LeadsPageElement | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const form = useForm<z.infer<typeof LeadsPageFormSchema>>({
    resolver: zodResolver(LeadsPageFormSchema),
    defaultValues: { elements: [] },
  });

  const handlePreviewClick = useCallback(() => {
    console.log('Preview clicked');
  }, []);

  const handleResetCanvas = useCallback(() => {
    const elementsCount = form.getValues('elements').length;

    if (elementsCount === 0) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to reset the canvas? This will remove all ${elementsCount} element${
        elementsCount === 1 ? '' : 's'
      } and cannot be undone.`,
    );

    if (confirmed) {
      form.reset({ elements: [] });
      setEditingElement(null);
      setSelectedElement(null);
    }
  }, [form]);

  const handleBackgroundClick = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;

    // Deselect if clicking on canvas background, frame background, or droppable area
    if (
      target.hasAttribute('data-canvas-background') ||
      target.hasAttribute('data-frame-background') ||
      target.hasAttribute('data-droppable-area')
    ) {
      setSelectedElement(null);
    }
  }, []);

  const submitLeadPageFormData = useCallback(() => {
    console.log('Lead Page Form submitted');
  }, []);

  const onDragEnd = useCallback(
    (result: DropResult<string>) => {
      const { source, destination, draggableId } = result;
      if (!destination) return;

      const elements = Array.from(form.getValues('elements'));

      const isDraggingFromSidebar = source.droppableId === 'SIDEBAR';
      const isDroppingToCanvas = destination.droppableId === 'CANVAS';

      // Case 1: Dragging from sidebar → add new element
      if (isDraggingFromSidebar && isDroppingToCanvas) {
        const newElement: LeadsPageElement = {
          id: crypto.randomUUID(),
          type: draggableId as LeadsPageElementTypeEnum,
          config: defaultConfigMap[draggableId as LeadsPageElementTypeEnum],
        } as LeadsPageElement;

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

  const handleLeadPageFormSubmission = form.handleSubmit(submitLeadPageFormData);

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <LeadPageBuilderHeader
        handlePreviewClick={handlePreviewClick}
        onSaveOrUpdateForm={handleLeadPageFormSubmission}
        onResetCanvas={handleResetCanvas}
        creatingPage={false}
        updatingPage={false}
        editMode={isEditMode}
        selectedDevice={selectedDevice}
        onDeviceChange={setSelectedDevice}
      />
      <LeadPageBuilderLayout>
        <DragDropContext onDragEnd={onDragEnd}>
          {editingElement ? (
            <ElementEditor
              key={editingElement.id}
              form={form}
              onClose={() => setEditingElement(null)}
              editingElement={editingElement}
            />
          ) : (
            <LeadPageElementSidebar form={form} />
          )}
          <LeadPageCanvasArea
            form={form}
            handleBackgroundClick={handleBackgroundClick}
            selectedElement={selectedElement}
            setSelectedElement={setSelectedElement}
            selectedDevice={selectedDevice}
            editingElement={editingElement}
            setEditingElement={setEditingElement}
          />
        </DragDropContext>
      </LeadPageBuilderLayout>
    </div>
  );
};

export default LeadPageBuilderWorkspace;
