import { DragDropContext, Draggable, Droppable, DropResult } from '@hello-pangea/dnd';
import { Card } from '@/components/ui/card';

import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { LeadPageFormSchema } from './schema';

import { LuLayoutTemplate } from 'react-icons/lu';

import LeadPageBuilderElementPreview from './LeadPageBuilderElementPreview';

interface Props {
  form: UseFormReturn<z.infer<typeof LeadPageFormSchema>>;
  handleBackgroundClick?: (e: React.MouseEvent<HTMLElement>) => void;
  selectedElement: string | null;
  setSelectedElement: React.Dispatch<React.SetStateAction<string | null>>;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: (result: DropResult<string>) => void;
}

const LeadPageCanvasArea: React.FC<Props> = ({
  form,
  handleBackgroundClick,
  setSelectedElement,
  selectedElement,
  onDrop,
  onDragEnd,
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
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="page-elements">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-4 min-h-[200px]"
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              onClick={handleBackgroundClick}
              data-droppable-area="true"
            >
              {form.watch('elements')?.length === 0 ? (
                <div
                  className="h-[400px] flex flex-col items-center justify-center text-center border-2 border-dashed rounded-lg bg-background/40"
                  data-droppable-area="true"
                >
                  <div className="p-4 rounded-full bg-primary/10 text-primary mb-4">
                    <LuLayoutTemplate className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">Start Building Your Form</h3>
                  <p className="text-sm text-muted-foreground max-w-[280px]">
                    Drag and drop elements from the left sidebar to create your form
                  </p>
                </div>
              ) : (
                form.watch('elements')?.map((element, index) => (
                  <Draggable key={element} draggableId={element} index={index}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedElement(element);
                        }}
                        className={`p-4 border rounded-lg hover:border-primary/50 hover:shadow-sm transition-all duration-200 bg-background ${
                          selectedElement === element ? 'border-primary bg-primary/5 shadow-sm' : ''
                        }`}
                      >
                        <LeadPageBuilderElementPreview />
                      </div>
                    )}
                  </Draggable>
                ))
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </Card>
  );
};

export default LeadPageCanvasArea;
