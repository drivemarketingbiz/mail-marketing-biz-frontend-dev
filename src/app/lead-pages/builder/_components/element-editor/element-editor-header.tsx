import { Button } from '@/components/ui/button';
import { FilePenLine, X } from 'lucide-react';

const ElementEditorHeader = ({ title, onCancel }: { title: string; onCancel: () => void }) => (
  <div className="px-4 py-4 border-b border-border/30 bg-background">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-primary/10 border border-primary/20">
        <FilePenLine className="w-5 h-5 text-primary" />
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-base text-foreground">Edit {title}</h3>
        <p className="text-xs text-muted-foreground">Changes apply automatically</p>
      </div>
      <Button variant="ghost" size="sm" onClick={onCancel}>
        <X className="w-4 h-4" />
      </Button>
    </div>
  </div>
);

export default ElementEditorHeader;
