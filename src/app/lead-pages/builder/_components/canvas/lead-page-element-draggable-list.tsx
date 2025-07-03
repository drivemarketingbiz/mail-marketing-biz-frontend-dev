import React from 'react';

import { Draggable } from '@hello-pangea/dnd';
import clsx from 'clsx';
import { Pencil, Sparkles } from 'lucide-react';

import { LeadsPageElement } from '@/interfaces/leads-page';
import { RequiredLeadPageTheme } from '@/interfaces/lead-page-builder';
import LeadPageBuilderElementPreview from '../lead-page-builder-element-preview';

interface Props {
  elements: LeadsPageElement[];
  selectedElement: LeadsPageElement | null;
  setSelectedElement: (el: LeadsPageElement) => void;
  setEditingElement: (el: LeadsPageElement) => void;
  onGenerateCopy: (element: LeadsPageElement) => void;
  generatingCopyForElement: string | null;
  generatingCopyForSubpageElements?: Set<string>;
  selectedDevice: 'desktop' | 'tablet' | 'mobile';
  theme: RequiredLeadPageTheme;
}

const LeadPageElementDraggableList: React.FC<Props> = ({
  elements,
  selectedElement,
  setSelectedElement,
  setEditingElement,
  onGenerateCopy,
  generatingCopyForElement,
  generatingCopyForSubpageElements,
  selectedDevice,
  theme,
}) => {
  const isGeneratingCopy = (elementId: string) => {
    return (
      generatingCopyForElement === elementId ||
      (generatingCopyForSubpageElements && generatingCopyForSubpageElements.has(elementId))
    );
  };

  return (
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
                <div className="absolute top-2 right-4 flex gap-2">
                  <div
                    className={clsx(
                      'bg-purple-600 hover:bg-purple-700 text-white text-xs p-3 font-medium cursor-pointer rounded-full transition-colors',
                      {
                        'animate-pulse bg-purple-700': isGeneratingCopy(element.id),
                        'opacity-50 cursor-not-allowed':
                          (generatingCopyForElement !== null && generatingCopyForElement !== element.id) ||
                          (generatingCopyForSubpageElements &&
                            generatingCopyForSubpageElements.size > 0 &&
                            !generatingCopyForSubpageElements.has(element.id)),
                      },
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (
                        generatingCopyForElement === null &&
                        (!generatingCopyForSubpageElements || generatingCopyForSubpageElements.size === 0)
                      ) {
                        onGenerateCopy(element);
                      }
                    }}
                    title={isGeneratingCopy(element.id) ? 'Generating copy...' : 'Generate AI copy'}
                  >
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div
                    className="bg-primary text-primary-foreground text-xs p-3 font-medium cursor-pointer rounded-full hover:bg-primary/90 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingElement(element);
                    }}
                    title="Edit element"
                  >
                    <Pencil className="w-4 h-4" />
                  </div>
                </div>
              )}
              {generatingCopyForSubpageElements && generatingCopyForSubpageElements.has(element.id) && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center rounded">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Sparkles className="w-4 h-4 animate-pulse text-purple-600" />
                    <span>Generating AI copy...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </Draggable>
      ))}
    </>
  );
};

export default LeadPageElementDraggableList;
