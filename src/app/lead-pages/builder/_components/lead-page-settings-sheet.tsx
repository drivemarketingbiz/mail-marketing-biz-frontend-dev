'use client';

import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Settings2, Type, Globe, Link2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: any;
  currentPageSlug: string | null;
  onUpdateSettings: (data: { params: any; body: { title: string; slug: string } }) => void;
  isUpdating: boolean;
}

interface PageSettings {
  title: string;
  slug: string;
  customDomain: string;
}

const LeadPageSettingsSheet: React.FC<Props> = ({
  isOpen,
  onOpenChange,
  form,
  currentPageSlug,
  onUpdateSettings,
  isUpdating,
}) => {
  const settingsForm = useForm<PageSettings>({
    defaultValues: {
      title: form.watch('title') || 'My Lead Page',
      slug: currentPageSlug || '',
      customDomain: '',
    },
  });

  // Update slug when currentPageSlug changes
  useEffect(() => {
    if (currentPageSlug) {
      settingsForm.setValue('slug', currentPageSlug);
    }
  }, [currentPageSlug, settingsForm]);

  const handleSaveSettings = () => {
    const settings = settingsForm.getValues();

    if (!settings.slug?.trim()) {
      settingsForm.setError('slug', { message: 'Slug is required' });
      return;
    }

    onUpdateSettings({
      params: {},
      body: {
        title: settings.title,
        slug: settings.slug.trim(),
      },
    });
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
                <Link2 className="w-4 h-4 text-primary" />
                <CardTitle className="text-base">Domain & URL</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="page-slug" className="text-sm font-medium">
                  Page Slug
                </Label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">/p/</span>
                  <Input
                    id="page-slug"
                    {...settingsForm.register('slug', { required: 'Slug is required' })}
                    placeholder="my-awesome-page"
                    className="max-w-md font-mono text-sm"
                  />
                  {settingsForm.formState.errors.slug && (
                    <p className="text-xs text-destructive mt-1">
                      {settingsForm.formState.errors.slug.message}
                    </p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">This will be the URL path for your page</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="custom-domain" className="text-sm font-medium">
                  Custom Domain
                </Label>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <Input
                    id="custom-domain"
                    {...settingsForm.register('customDomain')}
                    placeholder="yourdomain.com"
                    className="max-w-md font-mono text-sm"
                  />
                </div>
                <Badge variant="secondary" className="text-xs">
                  Coming Soon
                </Badge>
                <p className="text-xs text-muted-foreground">Use your own domain for this page</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t p-6">
          <div className="flex gap-3 items-center justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isUpdating}>
              Cancel
            </Button>
            <Button onClick={handleSaveSettings} disabled={isUpdating} loading={isUpdating}>
              Save Changes
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default LeadPageSettingsSheet;
