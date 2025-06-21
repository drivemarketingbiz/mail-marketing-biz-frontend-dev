'use client';

import { useForm } from 'react-hook-form';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, BarChart3, Settings2, Type, Globe } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: any;
}

interface PageSettings {
  title: string;
  seoTitle: string;
  seoDescription: string;
  primaryColor: string;
  fontFamily: string;
  googleAnalyticsId: string;
  facebookPixelId: string;
}

const LeadPageSettingsSheet: React.FC<Props> = ({ isOpen, onOpenChange, form }) => {
  const settingsForm = useForm<PageSettings>({
    defaultValues: {
      title: form.watch('title') || 'My Lead Page',
      seoTitle: '',
      seoDescription: '',
      primaryColor: '#3b82f6',
      fontFamily: 'Inter',
      googleAnalyticsId: '',
      facebookPixelId: '',
    },
  });

  const handleSaveSettings = () => {
    const settings = settingsForm.getValues();
    form.setValue('title', settings.title);
    console.log('Saving settings:', settings);
    onOpenChange(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[50vw] sm:max-w-none overflow-y-auto p-0">
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
          <SheetHeader className="p-6 pb-4">
            <div className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-primary" />
              <SheetTitle className="text-xl">Page Settings</SheetTitle>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Customize your lead page settings and appearance
            </p>
          </SheetHeader>
        </div>

        <div className="p-6 space-y-6">
          <Card className="border-0 shadow-sm bg-muted/30">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-primary" />
                <CardTitle className="text-base">Basic Information</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="page-title" className="text-sm font-medium">
                  Page Title
                </Label>
                <Input
                  id="page-title"
                  {...settingsForm.register('title')}
                  placeholder="Enter page title"
                  className="max-w-md"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-muted/30">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-primary" />
                <CardTitle className="text-base">SEO Optimization</CardTitle>
                <Badge variant="secondary" className="ml-auto text-xs">
                  Optional
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="seo-title" className="text-sm font-medium">
                  Meta Title
                </Label>
                <Input
                  id="seo-title"
                  {...settingsForm.register('seoTitle')}
                  placeholder="Optimized title for search engines"
                  className="max-w-lg"
                />
                <p className="text-xs text-muted-foreground">Recommended: 50-60 characters</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="seo-description" className="text-sm font-medium">
                  Meta Description
                </Label>
                <Textarea
                  id="seo-description"
                  {...settingsForm.register('seoDescription')}
                  placeholder="Brief description of your page for search results"
                  rows={3}
                  className="max-w-lg resize-none"
                />
                <p className="text-xs text-muted-foreground">Recommended: 150-160 characters</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-muted/30">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" />
                <CardTitle className="text-base">Analytics & Tracking</CardTitle>
                <Badge variant="secondary" className="ml-auto text-xs">
                  Optional
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="google-analytics" className="text-sm font-medium">
                  Google Analytics ID
                </Label>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <Input
                    id="google-analytics"
                    {...settingsForm.register('googleAnalyticsId')}
                    placeholder="G-XXXXXXXXXX"
                    className="max-w-xs font-mono text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="facebook-pixel" className="text-sm font-medium">
                  Facebook Pixel ID
                </Label>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <Input
                    id="facebook-pixel"
                    {...settingsForm.register('facebookPixelId')}
                    placeholder="123456789012345"
                    className="max-w-xs font-mono text-sm"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t p-6">
          <div className="flex gap-3">
            <Button onClick={handleSaveSettings} className="flex-1 max-w-32">
              Save Changes
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1 max-w-24">
              Cancel
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default LeadPageSettingsSheet;
