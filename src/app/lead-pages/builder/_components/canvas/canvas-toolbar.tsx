import React from 'react';

import { Button } from '@/components/ui/button';
import { LeadsPageElement } from '@/interfaces/leads-page';
import { Move, RotateCcw, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react';

interface Props {
  zoomLevel: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  selectedElement: LeadsPageElement | null;
  onDeleteElement: (id: string) => void;
  onDeselectElement: () => void;
}

const CanvasToolbar: React.FC<Props> = ({
  zoomLevel,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  selectedElement,
  onDeleteElement,
  onDeselectElement,
}) => (
  <div className="relative z-10 flex items-center justify-between px-4 py-2 bg-background/80 backdrop-blur-sm border-b border-border/30">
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
          onClick={() => onDeleteElement(selectedElement.id)}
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
    )}
  </div>
);

export default CanvasToolbar;
