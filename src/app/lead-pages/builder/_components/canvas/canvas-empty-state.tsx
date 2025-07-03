import React from 'react';

import { Button } from '@/components/ui/button';
import { Play } from 'lucide-react';
import { LuLayoutTemplate } from 'react-icons/lu';
import { RequiredLeadPageTheme } from '@/interfaces/lead-page-builder';

interface Props {
  theme: RequiredLeadPageTheme;
  onQuickStart: () => void;
}

const CanvasEmptyState: React.FC<Props> = ({ theme, onQuickStart }) => (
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
          onClick={onQuickStart}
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
);

export default CanvasEmptyState;
