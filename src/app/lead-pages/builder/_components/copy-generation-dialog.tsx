import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Check, Copy, RefreshCw, Wand2, Brain, Zap } from 'lucide-react';
import { LeadsPageElement } from '@/interfaces/leads-page';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CopySuggestions, CopyGenerationError } from '@/interfaces/copy-generation';

interface CopyGenerationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  element: LeadsPageElement | null;
  suggestions: CopySuggestions | CopyGenerationError | null;
  contextSource: 'brand-promise' | 'onboarding' | 'none';
  onApplySuggestion: (field: string, value: string) => void;
  onRegenerateForField: (field: string) => void;
  isRegenerating: string | null;
}

const CopyGenerationDialog: React.FC<CopyGenerationDialogProps> = ({
  isOpen,
  onClose,
  element,
  suggestions,
  contextSource,
  onApplySuggestion,
  onRegenerateForField,
  isRegenerating,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);

  const loadingMessages = [
    { icon: Brain, text: 'Analyzing your content...' },
    { icon: Wand2, text: 'Crafting compelling copy...' },
    { icon: Zap, text: 'Adding persuasive elements...' },
    { icon: Sparkles, text: 'Polishing the final touches...' },
    { icon: Brain, text: 'Understanding your audience...' },
    { icon: Wand2, text: 'Optimizing for conversions...' },
  ];

  useEffect(() => {
    if (!suggestions && isOpen) {
      setLoadingMessageIndex(0);
      const interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [suggestions, isOpen, loadingMessages.length]);

  const handleCopyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const LoadingContent = () => {
    const currentMessage = loadingMessages[loadingMessageIndex];
    const IconComponent = currentMessage.icon;

    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-6">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping opacity-20"></div>
          <div className="relative bg-primary/5 p-4 rounded-full">
            <IconComponent className="h-8 w-8 text-primary animate-pulse" />
          </div>
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold text-foreground animate-pulse">{currentMessage.text}</h3>
          <p className="text-sm text-muted-foreground">
            Our AI is working its magic to create compelling copy for your {element?.type.toLowerCase()}
          </p>
        </div>

        <div className="flex space-x-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>

        <div className="w-48 bg-muted rounded-full h-1 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary/60 to-primary rounded-full animate-pulse"></div>
        </div>
      </div>
    );
  };

  const renderSuggestionField = (fieldName: string, fieldLabel: string, options: unknown) => {
    if (!options || (Array.isArray(options) && options.length === 0)) return null;

    const isArray = Array.isArray(options);
    // Ensure we only process string arrays, filter out any non-string values
    const displayOptions = isArray
      ? (options as unknown[]).filter((item) => typeof item === 'string').map((item) => item as string)
      : typeof options === 'string'
      ? [options]
      : [];

    // If no valid string options after filtering, don't render
    if (displayOptions.length === 0) return null;

    return (
      <div key={fieldName} className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-sm">{fieldLabel}</h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRegenerateForField(fieldName)}
              disabled={isRegenerating !== null}
              className="h-6 w-6 p-0"
            >
              <RefreshCw className={`h-3 w-3 ${isRegenerating === fieldName ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
        <div className="space-y-2">
          {displayOptions.map((option: string, index: number) => (
            <div
              key={`${fieldName}-option-${index}`}
              className="p-3 border rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors group"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm flex-1">{option}</p>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopyToClipboard(option, `${fieldName}-${index}`)}
                    className="h-7 w-7 p-0"
                  >
                    {copiedField === `${fieldName}-${index}` ? (
                      <Check className="h-3 w-3 text-green-600" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onApplySuggestion(fieldName, option)}
                    className="h-7 w-7 p-0"
                  >
                    <Check className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderNestedSuggestions = (obj: Record<string, unknown>, parentKey = '') => {
    const fields = [];

    for (const [key, value] of Object.entries(obj)) {
      const fieldKey = parentKey ? `${parentKey}.${key}` : key;
      const fieldLabel = key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());

      if (Array.isArray(value)) {
        if (value.length > 0 && typeof value[0] === 'object' && value[0] !== null) {
          fields.push(
            <div key={fieldKey} className="space-y-2">
              <h4 className="font-medium text-sm">{fieldLabel}</h4>
              <div className="pl-4 border-l-2 border-muted space-y-4">
                {value.map((item, index) => (
                  <div key={`${fieldKey}-${index}`} className="space-y-2">
                    {renderNestedSuggestions(item as Record<string, unknown>, `${fieldKey}.${index}`)}
                  </div>
                ))}
              </div>
            </div>,
          );
        } else {
          fields.push(renderSuggestionField(fieldKey, fieldLabel, value));
        }
      } else if (typeof value === 'object' && value !== null) {
        fields.push(
          <div key={fieldKey} className="space-y-2">
            <h4 className="font-medium text-sm">{fieldLabel}</h4>
            <div className="pl-4 border-l-2 border-muted space-y-4">
              {renderNestedSuggestions(value as Record<string, unknown>, fieldKey)}
            </div>
          </div>,
        );
      } else if (typeof value === 'string') {
        fields.push(renderSuggestionField(fieldKey, fieldLabel, [value]));
      }
    }

    return fields;
  };

  if (!element) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <DialogTitle>
              {!suggestions ? 'Generating AI Copy...' : `AI Generated Copy for ${element.type}`}
            </DialogTitle>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 max-h-[60vh]">
          <div className="space-y-6 pr-4">
            {!suggestions ? (
              <LoadingContent />
            ) : 'error' in suggestions ? (
              <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                <p className="text-sm text-red-700">Failed to generate suggestions: {suggestions.error}</p>
                {suggestions.rawResponse && (
                  <details className="mt-2">
                    <summary className="text-xs text-red-600 cursor-pointer">Show raw response</summary>
                    <pre className="text-xs mt-2 bg-red-100 p-2 rounded overflow-auto">
                      {suggestions.rawResponse}
                    </pre>
                  </details>
                )}
              </div>
            ) : (
              renderNestedSuggestions(suggestions as Record<string, unknown>)
            )}
          </div>
        </ScrollArea>

        <Separator />

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {!suggestions ? 'Cancel' : 'Close'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CopyGenerationDialog;
