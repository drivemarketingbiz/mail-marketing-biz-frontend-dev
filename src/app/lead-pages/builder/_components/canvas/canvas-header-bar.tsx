import React from 'react';
import CanvasTabsBar from './canvas-tabs-bar';
import { LeadsPageFormSchema } from '@/app/lead-pages/builder/schemas/leads-page';
import { UseFormReturn } from 'react-hook-form';
import { LeadsPageElement } from '@/interfaces/leads-page';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Move, RotateCcw, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { CirclePlus } from 'lucide-react';
import CreateSlugDialog from '../subpage/create-slug-dialog';

interface Props {
  zoomLevel: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  selectedElement: LeadsPageElement | null;
  onDeleteElement: (elementId: string) => void;
  onDeselectElement: () => void;
  form: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
  selectedPage: string;
  setSelectedPage: React.Dispatch<React.SetStateAction<string>>;
  showSlugModal: boolean;
  setShowSlugModal: React.Dispatch<React.SetStateAction<boolean>>;
  onGenerateCopyForSubpage?: (subpageName: string, subpageContext: string) => Promise<void>;
}

const CanvasHeaderBar: React.FC<Props> = ({
  zoomLevel,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  selectedElement,
  onDeleteElement,
  onDeselectElement,
  form,
  selectedPage,
  setSelectedPage,
  showSlugModal,
  setShowSlugModal,
  onGenerateCopyForSubpage,
}) => {
  const renderElementActions = (element: LeadsPageElement) => {
    return (
      <div className="flex items-center gap-1">
        <div className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded">{element.type}</div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDeleteElement(element.id)}
          className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
          title="Delete Element (Delete key)"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDeselectElement}
          className="h-8 w-8 p-0"
          title="Deselect"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    );
  };

  const renderZoomControls = () => {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onZoomOut}
          disabled={zoomLevel <= 25}
          className="h-8 w-8 p-0"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <div className="text-xs font-medium text-muted-foreground min-w-[60px] text-center">{zoomLevel}%</div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onZoomIn}
          disabled={zoomLevel >= 200}
          className="h-8 w-8 p-0"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onZoomReset}
          className="h-8 w-8 p-0"
          title="Reset Zoom & Position (Ctrl+0)"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>
    );
  };

  return (
    <div className="flex justify-between gap-4 bg-background z-10 relative items-center px-4 py-2 backdrop-blur-sm border-b border-border/30">
      <div>{renderZoomControls()}</div>
      <div className="flex items-center gap-2">
        <CanvasTabsBar
          subpages={form.getValues('subpages') ?? []}
          selectedPage={selectedPage}
          setSelectedPage={setSelectedPage}
        />
      </div>
      <div className="flex flex-row items-center gap-x-2">
        {form.getValues()?.elements?.length > 1 && (
          <div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSlugModal(true)}
              className="gap-2 font-medium px-4"
            >
              <CirclePlus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Subpage</span>
            </Button>
          </div>
        )}
        <div>{selectedElement && renderElementActions(selectedElement)}</div>
      </div>
      <CreateSlugDialog
        isOpen={showSlugModal}
        onOpenChange={setShowSlugModal}
        leadsPageForm={form}
        onGenerateCopyForSubpage={onGenerateCopyForSubpage}
      />
    </div>
  );
};

export default CanvasHeaderBar;
