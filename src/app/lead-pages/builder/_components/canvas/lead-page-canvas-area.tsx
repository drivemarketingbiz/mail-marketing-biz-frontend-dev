import { Droppable } from '@hello-pangea/dnd';
import { Move } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';

import { LeadsPageFormSchema } from '@/app/lead-pages/builder/schemas/leads-page';
import { LeadsPageElement, LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import { RequiredLeadPageTheme } from '@/interfaces/lead-page-builder';
import defaultConfigMap from '../elements/default-config-map';

import CanvasEmptyState from './canvas-empty-state';
import LeadPageElementDraggableList from './lead-page-element-draggable-list';
import CanvasHeaderBar from './canvas-header-bar';

interface Props {
  form: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
  handleBackgroundClick?: (e: React.MouseEvent<HTMLElement>) => void;
  editingElement: LeadsPageElement | null;
  activePageElements: LeadsPageElement[];
  selectedElement: LeadsPageElement | null;
  setSelectedElement: React.Dispatch<React.SetStateAction<LeadsPageElement | null>>;
  setEditingElement: React.Dispatch<React.SetStateAction<LeadsPageElement | null>>;
  selectedDevice: 'desktop' | 'tablet' | 'mobile';
  selectedPage: string;
  setSelectedPage: React.Dispatch<React.SetStateAction<string>>;
  onGenerateCopy: (element: LeadsPageElement) => void;
  generatingCopyForElement: string | null;
  onGenerateCopyForSubpage?: (subpageName: string, subpageContext: string) => Promise<void>;
  generatingCopyForSubpageElements?: Set<string>;
}

const LeadPageCanvasArea: React.FC<Props> = ({
  form,
  handleBackgroundClick,
  setSelectedElement,
  selectedElement,
  selectedDevice,
  editingElement,
  setEditingElement,
  selectedPage,
  setSelectedPage,
  activePageElements,
  onGenerateCopy,
  generatingCopyForElement,
  onGenerateCopyForSubpage,
  generatingCopyForSubpageElements,
}) => {
  const getCurrentPageTheme = (): RequiredLeadPageTheme => {
    const defaultTheme: RequiredLeadPageTheme = {
      primaryColor: '#3B82F6',
      secondaryColor: '#1E40AF',
      backgroundColor: '#FFFFFF',
      textColor: '#1F2937',
    };

    if (selectedPage === 'Main Page') {
      const theme = form.watch('theme');
      return {
        primaryColor: theme?.primaryColor || defaultTheme.primaryColor,
        secondaryColor: theme?.secondaryColor || defaultTheme.secondaryColor,
        backgroundColor: theme?.backgroundColor || defaultTheme.backgroundColor,
        textColor: theme?.textColor || defaultTheme.textColor,
        fontFamily: theme?.fontFamily,
      };
    } else {
      const subpages = form.watch('subpages') || [];
      const currentSubpage = subpages.find((sp: { pageName: string }) => sp.pageName === selectedPage);
      const theme = currentSubpage?.theme;
      return {
        primaryColor: theme?.primaryColor || defaultTheme.primaryColor,
        secondaryColor: theme?.secondaryColor || defaultTheme.secondaryColor,
        backgroundColor: theme?.backgroundColor || defaultTheme.backgroundColor,
        textColor: theme?.textColor || defaultTheme.textColor,
        fontFamily: theme?.fontFamily,
      };
    }
  };

  const theme = getCurrentPageTheme();
  const [zoomLevel, setZoomLevel] = useState(100);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [framePosition, setFramePosition] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isMovingFrame, setIsMovingFrame] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [mouseDownPos, setMouseDownPos] = useState({ x: 0, y: 0 });
  const [_, setHasDragged] = useState(false);
  const [showSlugModal, setShowSlugModal] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const getCanvasWidth = () => {
    switch (selectedDevice) {
      case 'mobile':
        return 375;
      case 'tablet':
        return 768;
      case 'desktop':
      default:
        return 1200;
    }
  };

  const getCanvasScale = () => {
    const deviceScale = (() => {
      switch (selectedDevice) {
        case 'mobile':
          return 0.75;
        case 'tablet':
          return 0.85;
        case 'desktop':
        default:
          return 1.0;
      }
    })();

    return (deviceScale * zoomLevel) / 100;
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 25, 25));
  };

  const handleZoomReset = () => {
    setZoomLevel(100);
    setPanOffset({ x: 0, y: 0 });
    setFramePosition({ x: 0, y: 0 });
  };

  const handleDeleteElement = useCallback(
    (elementId: string) => {
      const isEditingDeletedElement = elementId === editingElement?.id;

      if (selectedPage === 'Main Page') {
        const elements = form.getValues('elements') || [];
        const updatedElements = elements.filter((el) => el.id !== elementId);
        form.setValue('elements', updatedElements, { shouldDirty: true });
      } else {
        const subpages = form.getValues('subpages') || [];
        const updatedSubpages = subpages.map((subpage) => {
          if (subpage.pageName === selectedPage) {
            return {
              ...subpage,
              elements: subpage.elements.filter((el) => el.id !== elementId),
            };
          }
          return subpage;
        });
        form.setValue('subpages', updatedSubpages, { shouldDirty: true });
      }

      setSelectedElement(null);
      if (isEditingDeletedElement) {
        setEditingElement(null);
      }
    },
    [form, selectedPage, editingElement, setSelectedElement, setEditingElement],
  );

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left click

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLastMousePos({ x, y });
    setMouseDownPos({ x, y });
    setHasDragged(false);

    if (e.target === canvasRef.current || (e.target as HTMLElement).hasAttribute('data-canvas-background')) {
      setIsPanning(true);
    }
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const dragDistance = Math.sqrt(Math.pow(x - mouseDownPos.x, 2) + Math.pow(y - mouseDownPos.y, 2));
      if (dragDistance > 3) {
        setHasDragged(true);
      }

      if (!isPanning && !isMovingFrame) return;

      const deltaX = x - lastMousePos.x;
      const deltaY = y - lastMousePos.y;

      if (isPanning) {
        setPanOffset((prev) => ({ x: prev.x + deltaX, y: prev.y + deltaY }));
      } else if (isMovingFrame) {
        setFramePosition((prev) => ({ x: prev.x + deltaX, y: prev.y + deltaY }));
      }

      setLastMousePos({ x, y });
    },
    [isPanning, isMovingFrame, lastMousePos, mouseDownPos],
  );

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
    setIsMovingFrame(false);
  }, []);

  const handleFrameMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (e.button !== 0) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLastMousePos({ x, y });
    setIsMovingFrame(true);
  }, []);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (selectedElement) {
        const target = e.target as HTMLElement;

        if (!target.closest('[data-element-container]')) {
          setSelectedElement(null);
        }
      }
    },
    [selectedElement, setSelectedElement],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Delete' && selectedElement) {
        handleDeleteElement(selectedElement.id);
      }

      if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          handleZoomIn();
        } else if (e.key === '-') {
          e.preventDefault();
          handleZoomOut();
        } else if (e.key === '0') {
          e.preventDefault();
          handleZoomReset();
        }
      }
    },
    [selectedElement, handleDeleteElement],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const addQuickStartTemplate = () => {
    const quickStartElements: LeadsPageElement[] = [
      {
        id: crypto.randomUUID(),
        type: LeadsPageElementTypeEnum.Header,
        config: defaultConfigMap[LeadsPageElementTypeEnum.Header],
      },
      {
        id: crypto.randomUUID(),
        type: LeadsPageElementTypeEnum.Form,
        config: defaultConfigMap[LeadsPageElementTypeEnum.Form],
      },
      {
        id: crypto.randomUUID(),
        type: LeadsPageElementTypeEnum.Footer,
        config: defaultConfigMap[LeadsPageElementTypeEnum.Footer],
      },
    ];

    setActivePageElements(quickStartElements);
  };

  const setActivePageElements = (newElements: LeadsPageElement[]) => {
    if (selectedPage === 'Main Page') {
      form.setValue('elements', newElements);
    } else {
      const subpages = form.getValues('subpages');
      const updatedSubpages = subpages.map((subpage) => {
        if (subpage.pageName === selectedPage) {
          return {
            ...subpage,
            elements: newElements,
          };
        }
        return subpage;
      });
      form.setValue('subpages', updatedSubpages);
    }
  };

  return (
    <div
      className="flex-1 flex flex-col bg-background relative overflow-hidden h-full"
      onClick={handleCanvasClick}
      style={{
        backgroundImage: `radial-gradient(circle, hsl(var(--muted-foreground)) 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
        backgroundPosition: '10px 10px',
      }}
    >
      <div className="absolute inset-0 bg-background/50 pointer-events-none" />

      <CanvasHeaderBar
        form={form}
        selectedPage={selectedPage}
        setSelectedPage={setSelectedPage}
        showSlugModal={showSlugModal}
        setShowSlugModal={setShowSlugModal}
        zoomLevel={zoomLevel}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
        selectedElement={selectedElement}
        onDeleteElement={handleDeleteElement}
        onDeselectElement={() => setSelectedElement(null)}
        onGenerateCopyForSubpage={onGenerateCopyForSubpage}
      />

      <div
        ref={canvasRef}
        className="flex-1 relative overflow-auto cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        data-canvas-background="true"
        style={{
          transform: `translate(${panOffset.x}px, ${panOffset.y}px)`,
        }}
      >
        <div
          className="absolute flex items-start justify-center w-full min-h-full py-6"
          style={{
            transform: `translate(${framePosition.x}px, ${framePosition.y}px) scale(${getCanvasScale()})`,
            transformOrigin: 'center top',
          }}
        >
          <div
            className={`shadow-lg relative cursor-move transition-colors group`}
            style={{
              width: `${getCanvasWidth()}px`,
              minHeight: form.watch('elements')?.length === 0 ? '800px' : 'fit-content',
              backgroundColor: theme?.backgroundColor || '#FFFFFF',
              color: theme?.textColor || '#1F2937',
            }}
            onMouseDown={handleFrameMouseDown}
            data-frame-background="true"
          >
            <div className="absolute -top-6 left-0 bg-muted/80 text-muted-foreground text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              <Move className="w-3 h-3" />
              <span>
                {selectedDevice === 'desktop' ? '1200px' : selectedDevice === 'tablet' ? '768px' : '375px'}{' '}
                Frame
              </span>
            </div>

            <Droppable droppableId="CANVAS" type="ELEMENT">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="w-full relative border-none"
                  onDragOver={(e) => e.preventDefault()}
                  onClick={handleBackgroundClick}
                  data-droppable-area="true"
                  style={{ minHeight: form.watch('elements')?.length === 0 ? '800px' : '0' }}
                >
                  {form.watch('elements')?.length === 0 ? (
                    <CanvasEmptyState theme={theme} onQuickStart={addQuickStartTemplate} />
                  ) : (
                    <>
                      <LeadPageElementDraggableList
                        elements={activePageElements}
                        selectedElement={selectedElement}
                        setSelectedElement={setSelectedElement}
                        setEditingElement={setEditingElement}
                        selectedDevice={selectedDevice}
                        theme={theme}
                        onGenerateCopy={onGenerateCopy}
                        generatingCopyForElement={generatingCopyForElement}
                        generatingCopyForSubpageElements={generatingCopyForSubpageElements}
                      />
                      {provided.placeholder}
                    </>
                  )}
                </div>
              )}
            </Droppable>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadPageCanvasArea;
