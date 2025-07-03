'use client';

import { useForm, UseFormReturn } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { LeadsPageFormSchema } from '@/app/lead-pages/builder/schemas/leads-page';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Settings2, Type, Link2, Search, X, Palette, Check, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface ColorPalette {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
}

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
  selectedPage: string;
  currentPageSlug: string | null;
  onUpdateSettings: (data: {
    params: Record<string, unknown>;
    body: {
      title: string;
      slug: string;
      seo?: {
        title?: string;
        description?: string;
        keywords?: string[];
      };
      theme?: {
        primaryColor: string;
        secondaryColor: string;
        backgroundColor: string;
        textColor: string;
        fontFamily?: string;
      };
    };
  }) => void;
  onDeleteSubpage?: (subpageId: string) => void;
  isUpdating: boolean;
  isDeleting?: boolean;
}

interface PageSettings {
  title: string;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  selectedPalette: string;
  customColors: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
  };
}

const predefinedPalettes: ColorPalette[] = [
  {
    id: 'modern-blue',
    name: 'Modern Blue',
    primaryColor: '#3B82F6',
    secondaryColor: '#1E40AF',
    backgroundColor: '#FFFFFF',
    textColor: '#1F2937',
  },
  {
    id: 'ocean-green',
    name: 'Ocean Green',
    primaryColor: '#10B981',
    secondaryColor: '#059669',
    backgroundColor: '#F0FDF4',
    textColor: '#1F2937',
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    primaryColor: '#F59E0B',
    secondaryColor: '#D97706',
    backgroundColor: '#FFFBEB',
    textColor: '#1F2937',
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    primaryColor: '#8B5CF6',
    secondaryColor: '#7C3AED',
    backgroundColor: '#FAF5FF',
    textColor: '#1F2937',
  },
  {
    id: 'crimson-red',
    name: 'Crimson Red',
    primaryColor: '#EF4444',
    secondaryColor: '#DC2626',
    backgroundColor: '#FEF2F2',
    textColor: '#1F2937',
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Dark',
    primaryColor: '#6366F1',
    secondaryColor: '#4F46E5',
    backgroundColor: '#111827',
    textColor: '#F9FAFB',
  },
  {
    id: 'minimalist-gray',
    name: 'Minimalist Gray',
    primaryColor: '#6B7280',
    secondaryColor: '#4B5563',
    backgroundColor: '#F9FAFB',
    textColor: '#1F2937',
  },
  {
    id: 'nature-earth',
    name: 'Nature Earth',
    primaryColor: '#92400E',
    secondaryColor: '#78350F',
    backgroundColor: '#FEFCE8',
    textColor: '#1F2937',
  },
];

const LeadPageSettingsSheet: React.FC<Props> = ({
  isOpen,
  onOpenChange,
  form,
  selectedPage,
  currentPageSlug,
  onUpdateSettings,
  onDeleteSubpage,
  isUpdating,
  isDeleting = false,
}) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('general');
  const [keywordInput, setKeywordInput] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const isMainPage = selectedPage === 'Main Page';

  const getCurrentPageData = () => {
    if (isMainPage) {
      return {
        title: form.watch('title') || 'My Lead Page',
        slug: currentPageSlug || '',
        seo: form.watch('seo') || {},
        theme: form.watch('theme') || {},
      };
    } else {
      const subpages = form.watch('subpages') || [];
      const currentSubpage = subpages.find((sp: any) => sp.pageName === selectedPage);
      return {
        title: currentSubpage?.pageName || selectedPage,
        slug: currentSubpage?.slug || '',
        seo: currentSubpage?.seo || {},
        theme: currentSubpage?.theme || {
          primaryColor: '#3B82F6',
          secondaryColor: '#1E40AF',
          backgroundColor: '#FFFFFF',
          textColor: '#1F2937',
        },
      };
    }
  };

  const currentPageData = getCurrentPageData();

  const getMatchingPalette = (theme: Record<string, unknown>) => {
    const currentColors = {
      primaryColor: theme?.primaryColor || '#3B82F6',
      secondaryColor: theme?.secondaryColor || '#1E40AF',
      backgroundColor: theme?.backgroundColor || '#FFFFFF',
      textColor: theme?.textColor || '#1F2937',
    };

    const matchingPalette = predefinedPalettes.find(
      (palette) =>
        palette.primaryColor === currentColors.primaryColor &&
        palette.secondaryColor === currentColors.secondaryColor &&
        palette.backgroundColor === currentColors.backgroundColor &&
        palette.textColor === currentColors.textColor,
    );

    return matchingPalette?.id || 'custom';
  };

  const settingsForm = useForm<PageSettings>({
    defaultValues: {
      title: currentPageData.title,
      slug: currentPageData.slug,
      seoTitle: currentPageData.seo?.title || '',
      seoDescription: currentPageData.seo?.description || '',
      seoKeywords: currentPageData.seo?.keywords || [],
      selectedPalette: getMatchingPalette(currentPageData.theme),
      customColors: {
        primaryColor: currentPageData.theme?.primaryColor || '#3B82F6',
        secondaryColor: currentPageData.theme?.secondaryColor || '#1E40AF',
        backgroundColor: currentPageData.theme?.backgroundColor || '#FFFFFF',
        textColor: currentPageData.theme?.textColor || '#1F2937',
      },
    },
  });

  const seoKeywords = settingsForm.watch('seoKeywords');
  const seoTitle = settingsForm.watch('seoTitle');
  const seoDescription = settingsForm.watch('seoDescription');
  const selectedPalette = settingsForm.watch('selectedPalette');
  const customColors = settingsForm.watch('customColors');

  // Watch for manual color changes and update selectedPalette accordingly
  useEffect(() => {
    if (customColors) {
      const matchingPalette = predefinedPalettes.find(
        (palette) =>
          palette.primaryColor === customColors.primaryColor &&
          palette.secondaryColor === customColors.secondaryColor &&
          palette.backgroundColor === customColors.backgroundColor &&
          palette.textColor === customColors.textColor,
      );

      const shouldBeSelected = matchingPalette?.id || 'custom';
      if (selectedPalette !== shouldBeSelected) {
        settingsForm.setValue('selectedPalette', shouldBeSelected);
      }
    }
  }, [customColors, selectedPalette, settingsForm]);

  useEffect(() => {
    const pageData = getCurrentPageData();
    const matchingPalette = getMatchingPalette(pageData.theme);

    settingsForm.setValue('title', pageData.title);
    settingsForm.setValue('slug', pageData.slug);
    settingsForm.setValue('seoTitle', pageData.seo?.title || '');
    settingsForm.setValue('seoDescription', pageData.seo?.description || '');
    settingsForm.setValue('seoKeywords', pageData.seo?.keywords || []);
    settingsForm.setValue('selectedPalette', matchingPalette);
    settingsForm.setValue('customColors', {
      primaryColor: pageData.theme?.primaryColor || '#3B82F6',
      secondaryColor: pageData.theme?.secondaryColor || '#1E40AF',
      backgroundColor: pageData.theme?.backgroundColor || '#FFFFFF',
      textColor: pageData.theme?.textColor || '#1F2937',
    });
  }, [
    selectedPage,
    form.watch('title'),
    currentPageSlug,
    form.watch('seo'),
    form.watch('theme'),
    form.watch('subpages'),
    settingsForm,
  ]);

  const addKeyword = () => {
    if (keywordInput.trim() && !seoKeywords.includes(keywordInput.trim())) {
      const newKeywords = [...seoKeywords, keywordInput.trim()];
      settingsForm.setValue('seoKeywords', newKeywords);
      setKeywordInput('');
    }
  };

  const removeKeyword = (keywordToRemove: string) => {
    const newKeywords = seoKeywords.filter((keyword) => keyword !== keywordToRemove);
    settingsForm.setValue('seoKeywords', newKeywords);
  };

  const handleKeywordInputKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addKeyword();
    }
  };

  const handlePaletteSelect = (palette: ColorPalette) => {
    settingsForm.setValue('selectedPalette', palette.id);
    settingsForm.setValue('customColors', {
      primaryColor: palette.primaryColor,
      secondaryColor: palette.secondaryColor,
      backgroundColor: palette.backgroundColor,
      textColor: palette.textColor,
    });
    toast({
      description: `Applied ${palette.name} color palette`,
    });
  };

  const handleSaveSettings = () => {
    const settings = settingsForm.getValues();

    if (!settings.slug?.trim()) {
      settingsForm.setError('slug', { message: 'Slug is required' });
      setActiveTab('domain');
      return;
    }

    onUpdateSettings({
      params: {},
      body: {
        title: settings.title,
        slug: settings.slug.trim(),
        seo: {
          title: settings.seoTitle?.trim() || undefined,
          description: settings.seoDescription?.trim() || undefined,
          keywords: settings.seoKeywords.length > 0 ? settings.seoKeywords : undefined,
        },
        theme: {
          primaryColor: settings.customColors.primaryColor,
          secondaryColor: settings.customColors.secondaryColor,
          backgroundColor: settings.customColors.backgroundColor,
          textColor: settings.customColors.textColor,
        },
      },
    });
  };

  const handleDeleteSubpage = () => {
    if (!isMainPage && onDeleteSubpage) {
      const subpages = form.watch('subpages') || [];
      const currentSubpage = subpages.find((sp: any) => sp.pageName === selectedPage);
      if (currentSubpage && 'id' in currentSubpage && typeof currentSubpage.id === 'string') {
        onDeleteSubpage(currentSubpage.id);
        setShowDeleteConfirm(false);
      }
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[50vw] sm:max-w-none overflow-y-auto p-0">
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
          <SheetHeader className="p-6 pb-4">
            <div className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-primary" />
              <SheetTitle className="text-xl">
                {isMainPage ? 'Main Page Settings' : `${selectedPage} Settings`}
              </SheetTitle>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Customize your {isMainPage ? 'main' : 'sub'} page settings and appearance
            </p>
          </SheetHeader>
        </div>

        <div className="p-2">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="general" className="flex items-center gap-2">
                <Type className="w-4 h-4" />
                General
              </TabsTrigger>
              <TabsTrigger value="domain" className="flex items-center gap-2">
                <Link2 className="w-4 h-4" />
                Domain
              </TabsTrigger>
              <TabsTrigger value="customization" className="flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Design
              </TabsTrigger>
            </TabsList>

            <div className="mt-6 px-4">
              <TabsContent value="general" className="space-y-6">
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
                        {isMainPage ? 'Page Title' : 'Subpage Name'}
                      </Label>
                      <Input
                        id="page-title"
                        {...settingsForm.register('title')}
                        placeholder={isMainPage ? 'Enter page title' : 'Enter subpage name'}
                      />
                      <p className="text-xs text-muted-foreground">
                        {isMainPage
                          ? 'This will appear in the browser tab and search results'
                          : 'This is the name displayed in the page navigation tabs'}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm bg-muted/30">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Search className="w-4 h-4 text-primary" />
                      <CardTitle className="text-base">SEO Settings</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="seo-title" className="text-sm font-medium">
                        SEO Title
                      </Label>
                      <Input
                        id="seo-title"
                        {...settingsForm.register('seoTitle')}
                        placeholder="Enter SEO title (50-60 characters)"
                        maxLength={60}
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Optimized for search engines and social sharing</span>
                        <span>{seoTitle?.length || 0}/60</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="seo-description" className="text-sm font-medium">
                        SEO Description
                      </Label>
                      <Textarea
                        id="seo-description"
                        {...settingsForm.register('seoDescription')}
                        placeholder="Enter a brief description for search engines (150-160 characters)"
                        className="resize-none"
                        rows={3}
                        maxLength={160}
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>This appears in search engine results</span>
                        <span>{seoDescription?.length || 0}/160</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="seo-keywords" className="text-sm font-medium">
                        SEO Keywords
                      </Label>
                      <div className="flex gap-2 items-center">
                        <Input
                          id="seo-keywords"
                          value={keywordInput}
                          onChange={(e) => setKeywordInput(e.target.value)}
                          onKeyPress={handleKeywordInputKeyPress}
                          placeholder="Enter keyword and press Enter"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addKeyword}
                          disabled={!keywordInput.trim()}
                        >
                          Add
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {seoKeywords.map((keyword, index) => (
                          <Badge key={index} variant="secondary" className="flex items-center gap-1">
                            {keyword}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-auto p-0 hover:bg-transparent"
                              onClick={() => removeKeyword(keyword)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </Badge>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Add relevant keywords to help search engines understand your content
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="domain" className="space-y-6">
                <Card className="border-0 shadow-sm bg-muted/30">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-primary" />
                      <CardTitle className="text-base">{isMainPage ? 'Page URL' : 'Subpage URL'}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="page-slug" className="text-sm font-medium">
                        {isMainPage ? 'Page Slug' : 'Subpage Slug'}
                      </Label>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                          {typeof window !== 'undefined' ? window.location.origin : ''}/p/
                        </span>
                        <Input
                          id="page-slug"
                          {...settingsForm.register('slug', { required: 'Slug is required' })}
                          placeholder={isMainPage ? 'my-awesome-page' : 'my-subpage'}
                          className="font-mono text-sm"
                        />
                      </div>
                      {settingsForm.formState.errors.slug && (
                        <p className="text-xs text-destructive mt-1">
                          {settingsForm.formState.errors.slug.message}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {isMainPage
                          ? 'This will be the URL path for your lead page. Use lowercase letters, numbers, and hyphens only.'
                          : 'This will be the URL path for your subpage. Use lowercase letters, numbers, and hyphens only.'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="customization" className="space-y-6">
                <Card className="border-0 shadow-sm bg-muted/30">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4 text-primary" />
                      <CardTitle className="text-base">Color Palette</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Choose a Color Palette</Label>
                      <div className="grid grid-cols-2 gap-3">
                        {predefinedPalettes.map((palette) => (
                          <div
                            key={palette.id}
                            onClick={() => handlePaletteSelect(palette)}
                            className={`relative cursor-pointer rounded-lg border-2 p-3 transition-all hover:shadow-md ${
                              selectedPalette === palette.id
                                ? 'border-primary shadow-md'
                                : 'border-muted hover:border-muted-foreground'
                            }`}
                          >
                            {selectedPalette === palette.id && (
                              <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full p-1">
                                <Check className="w-3 h-3" />
                              </div>
                            )}
                            <div className="space-y-2">
                              <div className="flex gap-1">
                                <div
                                  className="w-4 h-4 rounded-sm border"
                                  style={{ backgroundColor: palette.primaryColor }}
                                />
                                <div
                                  className="w-4 h-4 rounded-sm border"
                                  style={{ backgroundColor: palette.secondaryColor }}
                                />
                                <div
                                  className="w-4 h-4 rounded-sm border"
                                  style={{ backgroundColor: palette.backgroundColor }}
                                />
                                <div
                                  className="w-4 h-4 rounded-sm border"
                                  style={{ backgroundColor: palette.textColor }}
                                />
                              </div>
                              <p className="text-xs font-medium">{palette.name}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                      <Label className="text-sm font-medium">Custom Colors</Label>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="primary-color" className="text-xs text-muted-foreground">
                            Primary Color
                          </Label>
                          <div className="flex items-center gap-2">
                            <Input
                              id="primary-color"
                              type="color"
                              {...settingsForm.register('customColors.primaryColor')}
                              className="w-12 h-8 p-1 border rounded"
                            />
                            <Input
                              {...settingsForm.register('customColors.primaryColor')}
                              placeholder="#3B82F6"
                              className="font-mono text-sm"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="secondary-color" className="text-xs text-muted-foreground">
                            Secondary Color
                          </Label>
                          <div className="flex items-center gap-2">
                            <Input
                              id="secondary-color"
                              type="color"
                              {...settingsForm.register('customColors.secondaryColor')}
                              className="w-12 h-8 p-1 border rounded"
                            />
                            <Input
                              {...settingsForm.register('customColors.secondaryColor')}
                              placeholder="#1E40AF"
                              className="font-mono text-sm"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="background-color" className="text-xs text-muted-foreground">
                            Background Color
                          </Label>
                          <div className="flex items-center gap-2">
                            <Input
                              id="background-color"
                              type="color"
                              {...settingsForm.register('customColors.backgroundColor')}
                              className="w-12 h-8 p-1 border rounded"
                            />
                            <Input
                              {...settingsForm.register('customColors.backgroundColor')}
                              placeholder="#FFFFFF"
                              className="font-mono text-sm"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="text-color" className="text-xs text-muted-foreground">
                            Text Color
                          </Label>
                          <div className="flex items-center gap-2">
                            <Input
                              id="text-color"
                              type="color"
                              {...settingsForm.register('customColors.textColor')}
                              className="w-12 h-8 p-1 border rounded"
                            />
                            <Input
                              {...settingsForm.register('customColors.textColor')}
                              placeholder="#1F2937"
                              className="font-mono text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <div
                        className="p-4 rounded-lg border"
                        style={{
                          backgroundColor: customColors.backgroundColor,
                          color: customColors.textColor,
                          borderColor: customColors.primaryColor + '40',
                        }}
                      >
                        <div className="space-y-2">
                          <h3 className="font-semibold" style={{ color: customColors.primaryColor }}>
                            Preview
                          </h3>
                          <p className="text-sm">This is how your page colors will look.</p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              style={{
                                backgroundColor: customColors.primaryColor,
                                color: customColors.backgroundColor,
                              }}
                            >
                              Primary Button
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              style={{
                                borderColor: customColors.secondaryColor,
                                color: customColors.secondaryColor,
                              }}
                            >
                              Secondary Button
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        <div className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t p-6">
          <div className="flex gap-3 items-center justify-between">
            <div>
              {!isMainPage && onDeleteSubpage && (
                <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={isUpdating || isDeleting}>
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Subpage
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Subpage</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{selectedPage}"? This action cannot be undone. All
                        content and settings for this subpage will be permanently removed.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDeleteSubpage}
                        disabled={isDeleting}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {isDeleting ? 'Deleting...' : 'Delete Subpage'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
            <div className="flex gap-3 items-center">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isUpdating || isDeleting}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveSettings} disabled={isUpdating || isDeleting} loading={isUpdating}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default LeadPageSettingsSheet;
