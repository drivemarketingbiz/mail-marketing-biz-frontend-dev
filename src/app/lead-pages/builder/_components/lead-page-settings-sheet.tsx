'use client';

import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Settings2, Type, Link2, Globe, Copy, CheckCircle, Info, Search, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: any;
  currentPageSlug: string | null;
  onUpdateSettings: (data: {
    params: any;
    body: {
      title: string;
      slug: string;
      seo?: {
        title?: string;
        description?: string;
        keywords?: string[];
      };
      settings?: { customDomain?: string };
    };
  }) => void;
  isUpdating: boolean;
}

interface PageSettings {
  title: string;
  slug: string;
  customDomain: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
}

const LeadPageSettingsSheet: React.FC<Props> = ({
  isOpen,
  onOpenChange,
  form,
  currentPageSlug,
  onUpdateSettings,
  isUpdating,
}) => {
  const { toast } = useToast();
  const [showDnsInstructions, setShowDnsInstructions] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('general');
  const [keywordInput, setKeywordInput] = useState('');

  const settingsForm = useForm<PageSettings>({
    defaultValues: {
      title: form.watch('title') || 'My Lead Page',
      slug: currentPageSlug || '',
      customDomain: form.watch('customDomain') || '',
      seoTitle: form.watch('seo')?.title || '',
      seoDescription: form.watch('seo')?.description || '',
      seoKeywords: form.watch('seo')?.keywords || [],
    },
  });

  const customDomain = settingsForm.watch('customDomain');
  const seoKeywords = settingsForm.watch('seoKeywords');
  const seoTitle = settingsForm.watch('seoTitle');
  const seoDescription = settingsForm.watch('seoDescription');

  useEffect(() => {
    if (currentPageSlug) {
      settingsForm.setValue('slug', currentPageSlug);
    }
  }, [currentPageSlug, settingsForm]);

  useEffect(() => {
    const formCustomDomain = form.watch('customDomain');
    if (formCustomDomain !== undefined) {
      settingsForm.setValue('customDomain', formCustomDomain);
    }
  }, [form.watch('customDomain'), settingsForm]);

  useEffect(() => {
    const formSeo = form.watch('seo');
    if (formSeo) {
      settingsForm.setValue('seoTitle', formSeo.title || '');
      settingsForm.setValue('seoDescription', formSeo.description || '');
      settingsForm.setValue('seoKeywords', formSeo.keywords || []);
    }
  }, [form.watch('seo'), settingsForm]);

  useEffect(() => {
    setShowDnsInstructions(!!customDomain?.trim());
  }, [customDomain]);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      toast({
        description: 'Copied to clipboard',
      });
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      toast({
        variant: 'destructive',
        description: 'Failed to copy to clipboard',
      });
    }
  };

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
        settings: {
          customDomain: settings.customDomain?.trim() || undefined,
        },
      },
    });
  };

  const cnameName = customDomain ? customDomain.replace(/^https?:\/\//, '').replace(/\/$/, '') : '';
  const cnameValue = 'pages.yourdomain.com';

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
              <TabsTrigger value="custom-domain" className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Custom Domain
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
                        Page Title
                      </Label>
                      <Input
                        id="page-title"
                        {...settingsForm.register('title')}
                        placeholder="Enter page title"
                      />
                      <p className="text-xs text-muted-foreground">
                        This will appear in the browser tab and search results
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
                      <CardTitle className="text-base">Page URL</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="page-slug" className="text-sm font-medium">
                        Page Slug
                      </Label>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                          {typeof window !== 'undefined' ? window.location.origin : ''}/p/
                        </span>
                        <Input
                          id="page-slug"
                          {...settingsForm.register('slug', { required: 'Slug is required' })}
                          placeholder="my-awesome-page"
                          className="font-mono text-sm"
                        />
                      </div>
                      {settingsForm.formState.errors.slug && (
                        <p className="text-xs text-destructive mt-1">
                          {settingsForm.formState.errors.slug.message}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        This will be the URL path for your lead page. Use lowercase letters, numbers, and
                        hyphens only.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="custom-domain" className="space-y-6">
                <Card className="border-0 shadow-sm bg-muted/30">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-primary" />
                      <CardTitle className="text-base">Custom Domain</CardTitle>
                      <Badge variant="secondary" className="text-xs">
                        Optional
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="custom-domain" className="text-sm font-medium">
                        Custom Subdomain
                      </Label>
                      <Input
                        id="custom-domain"
                        {...settingsForm.register('customDomain')}
                        placeholder="leads.yourdomain.com"
                        className="font-mono text-sm"
                      />
                      <p className="text-xs text-muted-foreground">
                        Use your own domain for this lead page instead of the default URL
                      </p>
                    </div>

                    {showDnsInstructions && cnameName && (
                      <>
                        <Separator className="my-4" />
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <Info className="w-4 h-4 text-blue-500" />
                            <span>DNS Configuration Required</span>
                          </div>

                          <Alert>
                            <AlertDescription className="text-sm">
                              To use your custom domain, add the following CNAME record to your DNS settings:
                            </AlertDescription>
                          </Alert>

                          <div className="space-y-3">
                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                Record Type
                              </Label>
                              <div className="flex items-center gap-2">
                                <code className="bg-muted px-3 py-2 rounded text-sm font-mono flex-1">
                                  CNAME
                                </code>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => copyToClipboard('CNAME', 'type')}
                                  className="h-9 w-9 p-0"
                                >
                                  {copiedField === 'type' ? (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <Copy className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                Name
                              </Label>
                              <div className="flex items-center gap-2">
                                <code className="bg-muted px-3 py-2 rounded text-sm font-mono flex-1 break-all">
                                  {cnameName}
                                </code>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => copyToClipboard(cnameName, 'name')}
                                  className="h-9 w-9 p-0"
                                >
                                  {copiedField === 'name' ? (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <Copy className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                Value
                              </Label>
                              <div className="flex items-center gap-2">
                                <code className="bg-muted px-3 py-2 rounded text-sm font-mono flex-1">
                                  {cnameValue}
                                </code>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => copyToClipboard(cnameValue, 'value')}
                                  className="h-9 w-9 p-0"
                                >
                                  {copiedField === 'value' ? (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <Copy className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                TTL
                              </Label>
                              <div className="flex items-center gap-2">
                                <code className="bg-muted px-3 py-2 rounded text-sm font-mono flex-1">
                                  Auto (or 3600)
                                </code>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => copyToClipboard('3600', 'ttl')}
                                  className="h-9 w-9 p-0"
                                >
                                  {copiedField === 'ttl' ? (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <Copy className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>

                          <Alert>
                            <AlertDescription className="text-sm">
                              <strong>Note:</strong> DNS changes can take up to 24-48 hours to propagate. Your
                              custom domain will be available once the DNS records are properly configured.
                            </AlertDescription>
                          </Alert>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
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
