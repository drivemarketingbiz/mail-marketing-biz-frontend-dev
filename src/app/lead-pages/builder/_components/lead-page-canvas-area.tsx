import { Draggable, Droppable } from '@hello-pangea/dnd';
import { Card } from '@/components/ui/card';

import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { LeadPageFormSchema } from './schema';

import { LuLayoutTemplate } from 'react-icons/lu';

import LeadPageBuilderElementPreview from './lead-page-builder-element-preview';
import { LeadsPageElement } from '@/interfaces/leads-page';

interface Props {
  form: UseFormReturn<z.infer<typeof LeadPageFormSchema>>;
  handleBackgroundClick?: (e: React.MouseEvent<HTMLElement>) => void;
  selectedElement: LeadsPageElement | null;
  setSelectedElement: React.Dispatch<React.SetStateAction<LeadsPageElement | null>>;
  selectedDevice: 'desktop' | 'tablet' | 'mobile';
}

const LeadPageCanvasArea: React.FC<Props> = ({
  form,
  handleBackgroundClick,
  setSelectedElement,
  selectedElement,
  selectedDevice,
}) => {
  const getCanvasWidth = () => {
    switch (selectedDevice) {
      case 'mobile':
        return 'max-w-[375px]';
      case 'tablet':
        return 'max-w-[768px]';
      case 'desktop':
      default:
        return 'max-w-none';
    }
  };

  const getCanvasScale = () => {
    switch (selectedDevice) {
      case 'mobile':
        return 'scale-90';
      case 'tablet':
        return 'scale-95';
      case 'desktop':
      default:
        return 'scale-100';
    }
  };

  return (
    <div className="flex-1 flex justify-center bg-muted/10 p-8 overflow-auto">
      <div className={`transition-all duration-300 ${getCanvasScale()} ${getCanvasWidth()} w-full`}>
        <Card
          className="w-full bg-white shadow-xl border-0 overflow-hidden min-h-[600px]"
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
                className="min-h-[600px] w-full h-full relative"
                onDragOver={(e) => e.preventDefault()}
                onClick={handleBackgroundClick}
                data-droppable-area="true"
              >
                {form.watch('elements')?.length === 0 ? (
                  <div
                    className="h-full flex flex-col items-center justify-center text-center border-2 border-dashed border-muted-foreground/20 rounded-lg bg-muted/5 m-8"
                    data-droppable-area="true"
                  >
                    <div className="p-6 rounded-full bg-primary/10 text-primary mb-6">
                      <LuLayoutTemplate className="w-12 h-12" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-foreground">
                      Start Building Your Lead Page
                    </h3>
                    <p className="text-muted-foreground max-w-[320px] leading-relaxed">
                      Drag and drop elements from the left sidebar to create your professional lead capture
                      page
                    </p>
                  </div>
                ) : (
                  <div className="p-4 space-y-4">
                    {form.watch('elements')?.map((element, index) => (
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
                            className={`relative rounded-lg border-2 transition-all duration-200 cursor-pointer group ${
                              selectedElement?.id === element.id
                                ? 'border-primary bg-primary/5 shadow-lg'
                                : 'border-transparent hover:border-primary/30 hover:shadow-md'
                            }`}
                            key={element.id}
                          >
                            <LeadPageBuilderElementPreview
                              element={element}
                              isPreview={true}
                              selectedDevice={selectedDevice}
                            />
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg pointer-events-none" />
                          </div>
                        )}
                      </Draggable>
                    ))}
                  </div>
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </Card>
      </div>
    </div>
  );
};

export default LeadPageCanvasArea;
