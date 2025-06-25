import { Draggable, Droppable } from '@hello-pangea/dnd';

import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { LeadsPageFormSchema } from '@/app/lead-pages/builder/schemas/leads-page';

import { LuLayoutTemplate } from 'react-icons/lu';

import LeadPageBuilderElementPreview from './lead-page-builder-element-preview';
import { LeadsPageElement, LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import { Button } from '@/components/ui/button';
import { Play, ZoomIn, ZoomOut, RotateCcw, Trash2, X, Move, Pencil, CirclePlus } from 'lucide-react';
import { useEffect, useState, useCallback, useRef } from 'react';
import defaultConfigMap from './elements/default-config-map';
import clsx from 'clsx';
import CreateSlugDialog from './subpage/create-slug-dialog';

interface Props {
  form: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
  handleBackgroundClick?: (e: React.MouseEvent<HTMLElement>) => void;
  editingElement: LeadsPageElement | null;
  selectedElement: LeadsPageElement | null;
  setSelectedElement: React.Dispatch<React.SetStateAction<LeadsPageElement | null>>;
  setEditingElement: React.Dispatch<React.SetStateAction<LeadsPageElement | null>>;
  selectedDevice: 'desktop' | 'tablet' | 'mobile';
  selectedPage: string;
  setSelectedPage: React.Dispatch<React.SetStateAction<string>>;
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
}) => {
  const theme = form.watch('theme');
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
      const elements = form.getValues('elements') || [];
      const updatedElements = elements.filter((el) => el.id !== elementId);
      form.setValue('elements', updatedElements);
      setSelectedElement(null);

      const isEditingDeletedElement = elementId === editingElement?.id;
      if (isEditingDeletedElement) {
        setEditingElement(null);
      }
    },
    [form, setSelectedElement, editingElement, setEditingElement],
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

      // Check if we've dragged more than a few pixels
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
      // Only deselect if clicking outside any element
      if (selectedElement) {
        const target = e.target as HTMLElement;

        // Check if click is outside any element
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

    form.setValue('elements', quickStartElements);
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

      <div className="relative z-10 flex items-center justify-between px-4 py-2 bg-background/80 backdrop-blur-sm border-b border-border/30">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomOut}
            disabled={zoomLevel <= 25}
            className="h-8 w-8 p-0"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <div className="text-xs font-medium text-muted-foreground min-w-[60px] text-center">
            {zoomLevel}%
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomIn}
            disabled={zoomLevel >= 200}
            className="h-8 w-8 p-0"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomReset}
            className="h-8 w-8 p-0"
            title="Reset Zoom & Position (Ctrl+0)"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded flex items-center gap-1">
            <Move className="w-3 h-3" />
            <span>Drag canvas to pan, drag frame to move</span>
          </div>
        </div>

        {selectedElement && (
          <div className="flex items-center gap-2">
            <div className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded">
              {selectedElement.type}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDeleteElement(selectedElement.id)}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
              title="Delete Element (Delete key)"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedElement(null)}
              className="h-8 w-8 p-0"
              title="Deselect"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      <div
        className={clsx(
          'relative z-10 flex items-center px-4 py-2 bg-background/80 backdrop-blur-sm border-b border-border/30',
          { 'justify-end': form.getValues('subpages').length <= 1 },
        )}
      >
        {/* Tabs */}
        {form.getValues('subpages').length >= 1 && (
          <div className="flex flex-1 justify-center">
            <div className="flex flex-row gap-1 bg-muted/50 p-1 rounded-full">
              <Button
                key="main"
                variant={selectedPage === 'Main Page' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setSelectedPage('Main Page')}
                className="flex items-center gap-2 px-4 py-2 h-8 text-xs font-medium"
              >
                <span>Main Page</span>
              </Button>
              {form.getValues('subpages').map(({ pageName }) => (
                <Button
                  key={pageName}
                  variant={selectedPage === pageName ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedPage(pageName)}
                  className="flex items-center gap-2 px-4 py-2 h-8 text-xs font-medium"
                >
                  <span>{pageName}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Create Subpage Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowSlugModal(true)}
          className="gap-2 font-medium px-4"
        >
          <CirclePlus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Subpage</span>
        </Button>
        <CreateSlugDialog isOpen={showSlugModal} onOpenChange={setShowSlugModal} leadsPageForm={form} />
      </div>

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
                    <div
                      className="h-[800px] flex flex-col items-center justify-center text-center p-12"
                      data-droppable-area="true"
                    >
                      <div className="max-w-md mx-auto space-y-10">
                        <div className="space-y-6">
                          <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-2xl" />
                            <div className="relative w-20 h-20 mx-auto bg-gradient-to-br from-background to-muted border border-border/50 rounded-2xl flex items-center justify-center">
                              <LuLayoutTemplate className="w-10 h-10 text-muted-foreground/70" />
                            </div>
                          </div>

                          <div className="space-y-3">
                            <h2
                              className="text-2xl font-semibold tracking-tight"
                              style={{ color: theme?.primaryColor || '#1F2937' }}
                            >
                              Create Your Lead Page
                            </h2>
                            <p className="leading-relaxed text-sm max-w-xs mx-auto opacity-80">
                              Build professional lead capture pages with our drag-and-drop builder
                            </p>
                            {theme && (
                              <div className="text-xs opacity-60 mt-4">
                                Theme: {theme.primaryColor} | {theme.backgroundColor}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <Button
                            onClick={addQuickStartTemplate}
                            className="w-full h-11 text-sm font-medium"
                            style={{
                              backgroundColor: theme?.primaryColor || undefined,
                              borderColor: theme?.primaryColor || undefined,
                            }}
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Start with Template
                          </Button>

                          <div className="flex items-center gap-4 text-xs text-muted-foreground/60">
                            <div className="flex-1 h-px bg-border/30" />
                            <span>or drag elements from sidebar</span>
                            <div className="flex-1 h-px bg-border/30" />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 pt-2">
                          <div className="text-center space-y-2">
                            <div className="w-8 h-8 mx-auto bg-muted/40 rounded-lg flex items-center justify-center">
                              <div className="w-4 h-3 bg-muted-foreground/30 rounded-sm" />
                            </div>
                            <span className="text-xs text-muted-foreground/60">Header</span>
                          </div>
                          <div className="text-center space-y-2">
                            <div className="w-8 h-8 mx-auto bg-muted/40 rounded-lg flex items-center justify-center">
                              <div className="w-4 h-4 border border-muted-foreground/30 rounded" />
                            </div>
                            <span className="text-xs text-muted-foreground/60">Form</span>
                          </div>
                          <div className="text-center space-y-2">
                            <div className="w-8 h-8 mx-auto bg-muted/40 rounded-lg flex items-center justify-center">
                              <div className="w-3 h-1 bg-muted-foreground/30 rounded-full" />
                            </div>
                            <span className="text-xs text-muted-foreground/60">Footer</span>
                          </div>
                        </div>

                        <div className="pt-4 space-y-2">
                          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground/50">
                            <div className="w-1 h-1 bg-muted-foreground/30 rounded-full" />
                            <span>Use keyboard shortcuts for faster editing</span>
                          </div>
                          <div className="text-xs text-muted-foreground/40 space-x-4">
                            <span>⌘/Ctrl + Plus/Minus to zoom</span>
                            <span>Delete to remove</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {form.watch('elements')?.map((element, index) => (
                        <Draggable key={element.id} draggableId={element.id} index={index}>
                          {(provided, snapshot) => (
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
