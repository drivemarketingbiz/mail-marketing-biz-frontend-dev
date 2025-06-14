import { Card } from '@/components/ui/card';
import { LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import { Draggable, Droppable } from '@hello-pangea/dnd';

import { LuLayoutTemplate } from 'react-icons/lu';
import { RiDragMove2Line } from 'react-icons/ri';
import { LeadPageFormSchema } from './schema';
import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';
import { BookText, CircleHelp, Image, PanelBottom, PanelTop, Star, Video } from 'lucide-react';

interface Props {
  form: UseFormReturn<z.infer<typeof LeadPageFormSchema>>;
}

const elementIconMap: Record<LeadsPageElementTypeEnum, React.ElementType> = {
  [LeadsPageElementTypeEnum.FAQ]: CircleHelp,
  [LeadsPageElementTypeEnum.Footer]: PanelBottom,
  [LeadsPageElementTypeEnum.Form]: BookText,
  [LeadsPageElementTypeEnum.Header]: PanelTop,
  [LeadsPageElementTypeEnum.Image]: Image,
  [LeadsPageElementTypeEnum.Reviews]: Star,
  [LeadsPageElementTypeEnum.Video]: Video,
};

const LeadPageElementSidebar: React.FC<Props> = ({ form }) => {
  const addedElementTypes = form.getValues('elements')?.map((el) => el.type) ?? [];

  const availableElementTypes = Object.values(LeadsPageElementTypeEnum).filter(
    (type) => !addedElementTypes.includes(type),
  );

  return (
    <Card className="col-span-3 w-80 overflow-hidden bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-y-auto">
      <div className="p-4 border-b bg-background">
        <div className="flex items-center gap-2 text-primary">
          <LuLayoutTemplate className="w-5 h-5" />
          <h3 className="font-semibold">Page Elements</h3>
        </div>
      </div>

      {/* ✅ Droppable wrapper for the sidebar */}
      <Droppable droppableId="SIDEBAR" isDropDisabled={true} type="ELEMENT">
        {(provided) => (
          <div className="p-4 space-y-3" ref={provided.innerRef} {...provided.droppableProps}>
            {availableElementTypes.map((element, index) => {
              const Icon = elementIconMap[element];
              return (
                <Draggable draggableId={element} index={index} key={element}>
                  {(draggableProvided) => (
                    <div
                      ref={draggableProvided.innerRef}
                      {...draggableProvided.draggableProps}
                      {...draggableProvided.dragHandleProps}
                      className="group relative p-4 border rounded-lg cursor-pointer hover:border-primary/50 hover:shadow-sm hover:bg-background transition-all duration-200"
                    >
                      <div className="flex flex-row items-center justify-start gap-3">
                        <Icon />
                        <div className="flex-1 font-medium text-sm">{element}</div>
                        <RiDragMove2Line className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  )}
                </Draggable>
              );
            })}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </Card>
  );
};

export default LeadPageElementSidebar;
