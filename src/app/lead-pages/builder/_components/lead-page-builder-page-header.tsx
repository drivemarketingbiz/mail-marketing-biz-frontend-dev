import { Button } from '@/components/ui/button';
import {
  Settings,
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  ExternalLink,
  Edit,
} from 'lucide-react';
import { LeadsPageFormSchema } from '../schemas/leads-page';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';

interface Props {
  onSaveOrUpdateForm: () => void;
  onResetCanvas: () => void;
  onSettingsClick: () => void;
  onViewLive?: () => void;
  onBackClick: () => void;
  creatingPage: boolean;
  updatingPage: boolean;
  editMode?: boolean;
  selectedDevice: 'desktop' | 'tablet' | 'mobile';
  onDeviceChange: (device: 'desktop' | 'tablet' | 'mobile') => void;
  leadsPageForm: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
  currentPageName: string;
}

const LeadPageBuilderHeader: React.FC<Props> = ({
  onSaveOrUpdateForm,
  onResetCanvas,
  onSettingsClick,
  onViewLive,
  onBackClick,
  creatingPage,
  updatingPage,
  editMode = false,
  selectedDevice,
  onDeviceChange,
  leadsPageForm,
  currentPageName,
}) => {
  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' },
  ];

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-6 py-3 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 min-h-[60px]">
        <div className="flex items-center gap-4 flex-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBackClick}
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-medium">Back</span>
          </Button>
          <div className="h-5 w-px bg-border/50" />
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold">{currentPageName}</h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={onSettingsClick}
              className="p-1 h-7 w-7 text-muted-foreground hover:text-foreground"
            >
              <Edit className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-full">
          {devices.map((device) => {
            const Icon = device.icon;
            return (
              <Button
                key={device.id}
                variant={selectedDevice === device.id ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onDeviceChange(device.id)}
                className="flex items-center gap-2 px-4 py-2 h-8 text-xs font-medium"
              >
                <Icon className="w-4 h-4" />
                <span>{device.label}</span>
              </Button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 flex-1 justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetCanvas}
            className="gap-2 text-muted-foreground hover:text-destructive"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden md:inline font-medium">Reset</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onSettingsClick}
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden md:inline font-medium">Settings</span>
          </Button>
          {editMode && onViewLive && (
            <Button variant="outline" size="sm" onClick={onViewLive} className="gap-2 font-medium">
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">View Live</span>
            </Button>
          )}
          <Button
            form="lead-form"
            onClick={onSaveOrUpdateForm}
            loading={creatingPage || updatingPage}
            size="sm"
            className="gap-2 font-medium px-4"
          >
            {editMode ? 'Update' : 'Publish'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LeadPageBuilderHeader;
