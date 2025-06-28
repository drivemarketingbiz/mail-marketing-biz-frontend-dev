import React from 'react';

import { Draggable } from '@hello-pangea/dnd';
import clsx from 'clsx';
import { Pencil } from 'lucide-react';

import { LeadsPageElement } from '@/interfaces/leads-page';
import LeadPageBuilderElementPreview from '../lead-page-builder-element-preview';

interface Props {
  elements: LeadsPageElement[];
  selectedElement: LeadsPageElement | null;
  setSelectedElement: (el: LeadsPageElement) => void;
  setEditingElement: (el: LeadsPageElement) => void;
  selectedDevice: 'desktop' | 'tablet' | 'mobile';
  theme: any;
}

const LeadPageElementDraggableList: React.FC<Props> = ({
  elements,
  selectedElement,
  setSelectedElement,
  setEditingElement,
  selectedDevice,
  theme,
}) => (
  <>
    {elements.map((element, index) => (
      <Draggable key={element.id} draggableId={element.id} index={index}>
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedElement(element);
            }}
            data-element-container="true"
            className={clsx('relative transition-all duration-200 cursor-pointer group', {
              'ring-2 ring-primary ring-offset-2': selectedElement?.id === element.id,
            })}
          >
            <LeadPageBuilderElementPreview
              element={element}
              isPreview={true}
              selectedDevice={selectedDevice}
              theme={theme}
            />
            {selectedElement?.id === element.id && (
              <div className="absolute -top-6 left-0 bg-primary text-primary-foreground text-xs px-2 py-1 font-medium">
                {element.type}
              </div>
            )}
            {selectedElement?.id === element.id && (
              <div
                className="absolute top-2 right-4 bg-primary text-primary-foreground text-xs p-4 font-medium cursor-pointer rounded-full"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingElement(element);
                }}
              >
                <Pencil />
              </div>
            )}
          </div>
        )}
      </Draggable>
    ))}
  </>
);

export default LeadPageElementDraggableList;
