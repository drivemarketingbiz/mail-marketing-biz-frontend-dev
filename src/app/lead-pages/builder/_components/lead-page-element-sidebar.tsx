import { LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import { Draggable, Droppable } from '@hello-pangea/dnd';

import { LuLayoutTemplate, LuPlus } from 'react-icons/lu';
import { RiDragMove2Line } from 'react-icons/ri';
import { LeadsPageElement, LeadsPageFormSchema } from '@/app/lead-pages/builder/schemas/leads-page';
import { z } from 'zod';
import { UseFormReturn, useWatch } from 'react-hook-form';
import { BookText, CircleHelp, Image, PanelBottom, PanelTop, Star, Video } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useMemo } from 'react';

interface Props {
  form: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
  selectedPage: string;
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

const elementDescriptions: Record<LeadsPageElementTypeEnum, string> = {
  [LeadsPageElementTypeEnum.FAQ]: 'Add frequently asked questions',
  [LeadsPageElementTypeEnum.Footer]: 'Page footer with links and info',
  [LeadsPageElementTypeEnum.Form]: 'Lead capture form',
  [LeadsPageElementTypeEnum.Header]: 'Hero section with headline',
  [LeadsPageElementTypeEnum.Image]: 'Images and graphics',
  [LeadsPageElementTypeEnum.Reviews]: 'Customer testimonials',
  [LeadsPageElementTypeEnum.Video]: 'Video content',
};

const elementCategories = {
  Essential: [
    LeadsPageElementTypeEnum.Header,
    LeadsPageElementTypeEnum.Form,
    LeadsPageElementTypeEnum.Footer,
  ],
  Content: [LeadsPageElementTypeEnum.Image, LeadsPageElementTypeEnum.Video],
  'Social Proof': [LeadsPageElementTypeEnum.Reviews, LeadsPageElementTypeEnum.FAQ],
};

const LeadPageElementSidebar: React.FC<Props> = ({ form, selectedPage }) => {
  const elements = useWatch({ control: form.control, name: 'elements' });
  const subpages = useWatch({ control: form.control, name: 'subpages' });

  const activePageElements = useMemo(() => {
    if (selectedPage === 'Main Page') {
      return elements;
    }

    const subpage = subpages.find((sp) => sp.pageName === selectedPage);
    return subpage?.elements ?? [];
  }, [elements, selectedPage, subpages]);

  const addedElementTypes = activePageElements?.map((el) => el.type) ?? [];
  const isElementAdded = (element: LeadsPageElementTypeEnum) => addedElementTypes.includes(element);

  return (
    <div className="w-80 bg-background border-r border-border/30 pb-20 flex flex-col h-full">
      <div className="px-6 py-5 border-b border-border/30 bg-background">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 border border-primary/20">
            <LuLayoutTemplate className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-foreground">Elements</h3>
            <p className="text-sm text-muted-foreground">Drag to add to your page</p>
          </div>
        </div>
      </div>

      <Droppable droppableId="SIDEBAR" isDropDisabled={true} type="ELEMENT">
        {(provided) => (
          <div className="flex-1 overflow-y-auto" ref={provided.innerRef} {...provided.droppableProps}>
            <div className="p-4 space-y-6">
              {Object.entries(elementCategories).map(([categoryName, elements]) => (
                <div key={categoryName} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-medium text-muted-foreground/70 uppercase tracking-wider">
                      {categoryName}
                    </h4>
                    <div className="flex-1 h-px bg-border/20" />
                  </div>

                  <div className="grid gap-2">
                    {elements
                      .filter((element) => !isElementAdded(element))
                      .map((element, index) => {
                        const Icon = elementIconMap[element];
                        const globalIndex = Object.values(elementCategories)
                          .flat()
                          .filter((el) => !isElementAdded(el))
                          .indexOf(element);

                        return (
                          <Draggable draggableId={element} index={globalIndex} key={element}>
                            {(draggableProvided, snapshot) => (
                              <div
                                ref={draggableProvided.innerRef}
                                {...draggableProvided.draggableProps}
                                {...draggableProvided.dragHandleProps}
                                className={`group relative p-4 border border-border/40 transition-all duration-200 hover:border-primary/40 hover:bg-accent/20 cursor-grab active:cursor-grabbing ${
                                  snapshot.isDragging ? 'border-primary/60 bg-accent/30' : ''
                                }`}
                              >
                                <div className="flex items-start gap-3">
                                  <div className="p-2 bg-muted/60 group-hover:bg-primary/10 transition-colors border border-muted-foreground/10">
                                    <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h5 className="font-medium text-sm truncate text-foreground">
                                        {element}
                                      </h5>
                                      <LuPlus className="w-3 h-3 text-muted-foreground/60 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <p className="text-xs text-muted-foreground/80 leading-relaxed">
                                      {elementDescriptions[element]}
                                    </p>
                                  </div>
                                  <RiDragMove2Line className="w-4 h-4 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-all duration-200 ml-auto" />
                                </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                  </div>

                  {elements.every((element) => isElementAdded(element)) && (
                    <div className="text-center py-4">
                      <Badge variant="secondary" className="text-xs bg-muted/50 text-muted-foreground">
                        All {categoryName.toLowerCase()} elements added
                      </Badge>
                    </div>
                  )}
                </div>
              ))}

              {Object.values(elementCategories)
                .flat()
                .every((element) => isElementAdded(element)) && (
                <div className="text-center py-8">
                  <div className="p-4 bg-muted/20 border border-muted-foreground/10">
                    <LuLayoutTemplate className="w-8 h-8 text-muted-foreground/60 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground/70">
                      All elements have been added to your page
                    </p>
                  </div>
                </div>
              )}
            </div>
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default LeadPageElementSidebar;
