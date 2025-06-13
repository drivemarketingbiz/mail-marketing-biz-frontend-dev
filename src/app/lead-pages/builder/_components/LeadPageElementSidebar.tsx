import { Card } from '@/components/ui/card';

import { LeadsPageElements } from '@/interfaces/leads-page';
import { Draggable, Droppable } from '@hello-pangea/dnd';

import { LuLayoutTemplate } from 'react-icons/lu';
import { RiDragMove2Line } from 'react-icons/ri';

const LeadPageElementSidebar = () => {
  const ELEMENT_TYPES = Object.values(LeadsPageElements);

  return (
    <Card className="col-span-3 w-80 overflow-hidden bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-y-auto">
      <div className="p-4 border-b bg-background">
        <div className="flex items-center gap-2 text-primary">
          <LuLayoutTemplate className="w-5 h-5" />
          <h3 className="font-semibold">Page Elements</h3>
        </div>
      </div>
      <Droppable droppableId="SIDEBAR" isDropDisabled>
        {(provided) => (
          <div className="divide-y" ref={provided.innerRef} {...provided.droppableProps}>
            <div className="p-4 space-y-3">
              {ELEMENT_TYPES.map((element, index) => (
                <Draggable draggableId={element} index={index} key={element}>
                  {(draggableProvided) => (
                    <div
                      ref={draggableProvided.innerRef}
                      {...draggableProvided.draggableProps}
                      {...draggableProvided.dragHandleProps}
                      className="group relative p-4 border rounded-lg cursor-pointer hover:border-primary/50 hover:shadow-sm hover:bg-background transition-all duration-200"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 font-medium text-sm">{element}</div>
                        <RiDragMove2Line className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          </div>
        )}
      </Droppable>
    </Card>
  );
};

export default LeadPageElementSidebar;
