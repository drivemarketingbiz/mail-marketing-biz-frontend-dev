import { DragDropContext, Draggable, Droppable, DropResult } from '@hello-pangea/dnd';
import { Card } from '@/components/ui/card';

import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { LeadPageFormSchema } from './schema';

import { LuLayoutTemplate } from 'react-icons/lu';

import LeadPageBuilderElementPreview from './LeadPageBuilderElementPreview';
import { LeadsPageElement } from '@/interfaces/leads-page';

interface Props {
  form: UseFormReturn<z.infer<typeof LeadPageFormSchema>>;
  handleBackgroundClick?: (e: React.MouseEvent<HTMLElement>) => void;
  selectedElement: LeadsPageElement | null;
  setSelectedElement: React.Dispatch<React.SetStateAction<LeadsPageElement | null>>;
}

const LeadPageCanvasArea: React.FC<Props> = ({
  form,
  handleBackgroundClick,
  setSelectedElement,
  selectedElement,
}) => {
  return (
    <Card
      className="col-span-6 flex flex-1 overflow-hidden bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-y-auto"
      style={
        {
          '--form-accent-color': 'var(--theme-primary)',
          '--form-accent-color-light': 'var(--theme-secondary)',
        } as React.CSSProperties
      }
    >
      <Droppable droppableId="CANVAS" type="ELEMENT">
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="space-y-4 min-h-[200px] w-full h-full"
            onDragOver={(e) => e.preventDefault()}
            onClick={handleBackgroundClick}
            data-droppable-area="true"
          >
            {form.watch('elements')?.length === 0 ? (
              <div
                className="h-full flex flex-col items-center justify-center text-center border-2 border-dashed rounded-lg bg-background/40"
                data-droppable-area="true"
              >
                <div className="p-4 rounded-full bg-primary/10 text-primary mb-4">
                  <LuLayoutTemplate className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-medium mb-2">Start Building Your Lead Page</h3>
                <p className="text-sm text-muted-foreground max-w-[280px]">
                  Drag and drop elements from the left sidebar to create your lead page
                </p>
              </div>
            ) : (
              form.watch('elements')?.map((element, index) => (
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
                      className={`p-4 rounded-lg hover:border-primary/50 hover:shadow-sm transition-all duration-200 bg-background ${
                        selectedElement?.id === element.id ? 'border-primary bg-primary/5 shadow-sm' : ''
                      }`}
                      key={element.id}
                    >
                      <LeadPageBuilderElementPreview text={element.id} />
                    </div>
                  )}
                </Draggable>
              ))
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </Card>
  );
};

export default LeadPageCanvasArea;
