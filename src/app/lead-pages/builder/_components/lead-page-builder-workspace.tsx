'use client';

import { useCallback, useState, useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { LeadsPageFormSchema } from '@/app/lead-pages/builder/schemas/leads-page';
import LeadPageBuilderHeader from './lead-page-builder-page-header';
import LeadPageElementSidebar from './lead-page-element-sidebar';
import LeadPageBuilderLayout from './lead-page-builder-layout';
import LeadPageCanvasArea from './canvas/lead-page-canvas-area';
import LeadPageSettingsSheet from './lead-page-settings-sheet';
import { LeadsPageElement, LeadsPageElementTypeEnum, LeadsPageSlug } from '@/interfaces/leads-page';
import defaultConfigMap from './elements/default-config-map';
import ElementEditor from './element-editor';
import { useApiMutation } from '@/hooks/useApi';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/components/ui/use-toast';
import { useErrorToast } from '@/hooks/useErrorToast';
import CopyGenerationDialog from './copy-generation-dialog';
import { Response as ApiResponse } from '@/interfaces/response';
import {
  GenerateCopyRequest,
  GenerateCopyResponse,
  CopySuggestions,
  CopyGenerationError,
  GenerateSubpageCopyRequest,
  GenerateSubpageCopyResponse,
  GenerateElementCopyDirectRequest,
  GenerateElementCopyDirectResponse,
} from '@/interfaces/copy-generation';

interface Props {
  isEditMode?: boolean;
}

interface LeadPage {
  id: string;
  title: string;
  slug: string;
  description?: string;
  elements: LeadsPageElement[];
  subpages?: LeadsPageSlug[];
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  settings?: {
    customDomain?: string;
    favicon?: string;
    analytics?: {
      googleAnalytics?: string;
      facebookPixel?: string;
    };
  };
  theme?: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily?: string;
  };
  status: 'draft' | 'published';
}

interface CreateLeadPageElementDto {
  type: string;
  config: any;
  position: {
    order: number;
    x?: number;
    y?: number;
    width?: string;
    height?: string;
  };
  styles?: Record<string, any>;
}

interface CreateLeadPageSubpageDto {
  id: string;
  slug: string;
  pageName: string;
  description?: string;
  elements: CreateLeadPageElementDto[];
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  settings?: {
    customDomain?: string;
    favicon?: string;
    analytics?: {
      googleAnalytics?: string;
      facebookPixel?: string;
    };
  };
  theme?: {
    primaryColor?: string;
    secondaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
  };
}

interface CreateLeadPageDto {
  title: string;
  slug: string;
  description?: string;
  elements: CreateLeadPageElementDto[];
  subpages?: CreateLeadPageSubpageDto[];
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  settings?: {
    customDomain?: string;
    favicon?: string;
    analytics?: {
      googleAnalytics?: string;
      facebookPixel?: string;
    };
  };
  theme?: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily?: string;
  };
}

interface UpdateLeadPageDto {
  title: string;
  slug?: string;
  description?: string;
  elements: CreateLeadPageElementDto[];
  subpages?: CreateLeadPageSubpageDto[];
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  settings?: {
    customDomain?: string;
    favicon?: string;
    analytics?: {
      googleAnalytics?: string;
      facebookPixel?: string;
    };
  };
  theme?: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily?: string;
  };
}

interface Response<T> {
  success: boolean;
  data: T;
  meta?: {
    status: number;
    timestamp: string;
  };
}

const LeadPageBuilderWorkspace: React.FC<Props> = () => {
  const [selectedElement, setSelectedElement] = useState<LeadsPageElement | null>(null);
  const [editingElement, setEditingElement] = useState<LeadsPageElement | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [currentPageSlug, setCurrentPageSlug] = useState<string | null>(null);
  const [selectedPage, setSelectedPage] = useState<string>('Main Page');
  const [pageStatus, setPageStatus] = useState<'draft' | 'published'>('draft');

  // Copy generation states
  const [generatingCopyForElement, setGeneratingCopyForElement] = useState<string | null>(null);
  const [copyGenerationDialog, setCopyGenerationDialog] = useState<{
    isOpen: boolean;
    element: LeadsPageElement | null;
    suggestions: CopySuggestions | CopyGenerationError | null;
    contextSource: 'brand-promise' | 'onboarding' | 'none';
  }>({
    isOpen: false,
    element: null,
    suggestions: null,
    contextSource: 'none',
  });
  const [regeneratingField, setRegeneratingField] = useState<string | null>(null);
  // Subpage copy generation tracking
  const [generatingCopyForSubpageElements, setGeneratingCopyForSubpageElements] = useState<Set<string>>(
    new Set(),
  );
  const [subpageCopyContext, setSubpageCopyContext] = useState<string>('');

  const router = useRouter();
  const searchParams = useSearchParams();
  const pageId = searchParams.get('id');
  const isEditModeActual = Boolean(pageId);
  const { toast } = useToast();
  const showErrorToast = useErrorToast();

  const form = useForm<z.infer<typeof LeadsPageFormSchema>>({
    resolver: zodResolver(LeadsPageFormSchema),
    defaultValues: {
      title: 'My Lead Page',
      elements: [],
      seo: {
        title: '',
        description: '',
        keywords: [],
      },
      theme: {
        primaryColor: '#3B82F6',
        secondaryColor: '#1E40AF',
        backgroundColor: '#FFFFFF',
        textColor: '#1F2937',
      },
      subpages: [],
    },
  });

  const getCurrentPageName = useCallback(() => {
    if (selectedPage === 'Main Page') {
      return form.watch('title') || 'My Lead Page';
    } else {
      const subpages = form.watch('subpages') || [];
      const currentSubpage = subpages.find((sp: any) => sp.pageName === selectedPage);
      return currentSubpage?.pageName || selectedPage;
    }
  }, [selectedPage, form]);

  const { mutate: createLeadPage, isPending: creatingPage } = useApiMutation<
    Response<LeadPage>,
    CreateLeadPageDto
  >('/lead-pages', 'POST', {
    onSuccess: (response) => {
      const publicUrl = `${window.location.origin}/p/${response.data.slug}`;
      toast({
        title: 'Success!',
        description: `Lead page created and published successfully! View at: ${publicUrl}`,
      });
      setPageStatus('published');
      router.push(`/lead-pages/builder?id=${response.data.id}`);
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  const { mutate: updateLeadPage, isPending: updatingPage } = useApiMutation<
    Response<LeadPage>,
    UpdateLeadPageDto
  >(pageId ? `/lead-pages/${pageId}` : '', 'PUT', {
    onSuccess: (response) => {
      toast({
        title: 'Success!',
        description: 'Lead page updated successfully!',
      });
      if (response.data.slug !== currentPageSlug) {
        setCurrentPageSlug(response.data.slug);
      }
      setPageStatus('published');
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  const { mutate: updatePageSettings, isPending: updatingSettings } = useApiMutation<
    Response<LeadPage>,
    {
      title: string;
      slug: string;
      seo?: { title?: string; description?: string; keywords?: string[] };
      theme?: {
        primaryColor: string;
        secondaryColor: string;
        backgroundColor: string;
        textColor: string;
        fontFamily?: string;
      };
    }
  >(pageId ? `/lead-pages/${pageId}` : '', 'PUT', {
    onSuccess: (response) => {
      toast({
        title: 'Success!',
        description: 'Page settings updated successfully!',
      });
      form.setValue('title', response.data.title);
      if (response.data.theme) {
        form.setValue('theme', response.data.theme);
      }
      setCurrentPageSlug(response.data.slug);
      setIsSettingsOpen(false);
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  const { mutate: updateSubpageSettings, isPending: updatingSubpageSettings } = useApiMutation<
    Response<any>,
    {
      pageName: string;
      slug: string;
      seo?: { title?: string; description?: string; keywords?: string[] };
      theme?: {
        primaryColor: string;
        secondaryColor: string;
        backgroundColor: string;
        textColor: string;
        fontFamily?: string;
      };
    }
  >(pageId ? `/lead-pages/${pageId}/subpages` : '', 'PUT', {
    onSuccess: (response) => {
      toast({
        title: 'Success!',
        description: 'Subpage settings updated successfully!',
      });

      const subpages = form.getValues('subpages') || [];
      const updatedSubpages = subpages.map((subpage: any) => {
        if (subpage.pageName === selectedPage) {
          return {
            ...subpage,
            ...response.data,
          };
        }
        return subpage;
      });
      form.setValue('subpages', updatedSubpages);
      setIsSettingsOpen(false);
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  const { mutate: deleteSubpageMutation, isPending: deletingSubpage } = useApiMutation<
    void,
    {},
    { subpageId: string }
  >(
    (params: { subpageId: string }) => (pageId ? `/lead-pages/${pageId}/subpages/${params.subpageId}` : ''),
    'DELETE',
    {
      onSuccess: () => {
        toast({
          title: 'Success!',
          description: 'Subpage deleted successfully!',
        });
        const subpages = form.getValues('subpages') || [];
        const updatedSubpages = subpages.filter((subpage: any) => subpage.id !== currentDeletingSubpageId);
        form.setValue('subpages', updatedSubpages);
        setSelectedPage('Main Page');
        setIsSettingsOpen(false);
        setCurrentDeletingSubpageId(null);
      },
      onError: (error) => {
        showErrorToast(error);
        setCurrentDeletingSubpageId(null);
      },
    },
  );

  const [currentDeletingSubpageId, setCurrentDeletingSubpageId] = useState<string | null>(null);

  const handleDeleteSubpage = useCallback(
    (subpageId: string) => {
      if (!pageId) return;

      setCurrentDeletingSubpageId(subpageId);
      deleteSubpageMutation({ params: { subpageId }, body: {} });
    },
    [pageId, deleteSubpageMutation],
  );

  const handlePageSettingsUpdate = (data: {
    params: any;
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
  }) => {
    if (pageStatus === 'published') {
      if (selectedPage === 'Main Page') {
        updatePageSettings(data);
      } else {
        updateSubpageSettings({
          params: data.params,
          body: {
            pageName: data.body.title,
            slug: data.body.slug,
            seo: data.body.seo,
            theme: data.body.theme,
          },
        });
      }
    } else {
      if (selectedPage === 'Main Page') {
        form.setValue('title', data.body.title);
        if (data.body.seo) {
          form.setValue('seo', data.body.seo);
        }
        if (data.body.theme) {
          form.setValue('theme', data.body.theme);
        }
        setCurrentPageSlug(data.body.slug);
        toast({
          title: 'Settings Updated',
          description: 'Settings saved locally. They will be applied when you publish the page.',
        });
      } else {
        const subpages = form.getValues('subpages') || [];
        const updatedSubpages = subpages.map((subpage: any) => {
          if (subpage.pageName === selectedPage) {
            return {
              ...subpage,
              pageName: data.body.title,
              slug: data.body.slug,
              seo: data.body.seo || subpage.seo,
              theme: data.body.theme || subpage.theme,
            };
          }
          return subpage;
        });
        form.setValue('subpages', updatedSubpages);
        toast({
          title: 'Settings Updated',
          description: 'Settings saved locally. They will be applied when you publish the page.',
        });
      }
      setIsSettingsOpen(false);
    }
  };

  const { mutate: fetchLeadPage } = useApiMutation<Response<LeadPage>, {}>(
    pageId ? `/lead-pages/${pageId}` : '',
    'GET',
    {
      onSuccess: (response) => {
        const page = response.data;

        const frontendElements: LeadsPageElement[] = page.elements.map((element: any) => ({
          id: element.id || crypto.randomUUID(),
          type: element.type as LeadsPageElementTypeEnum,
          config: element.config,
        }));

        const frontendSubpages =
          (page as any).subpages?.map((subpage: any) => ({
            id: subpage.id,
            slug: subpage.slug,
            pageName: subpage.pageName,
            description: subpage.description,
            seo: subpage.seo || {},
            settings: subpage.settings || {},
            theme: subpage.theme || {},
            elements:
              subpage.elements?.map((element: any) => ({
                id: element.id || crypto.randomUUID(),
                type: element.type as LeadsPageElementTypeEnum,
                config: element.config,
              })) || [],
          })) || [];

        form.reset({
          title: page.title,
          seo: {
            title: page.seo?.title || '',
            description: page.seo?.description || '',
            keywords: page.seo?.keywords || [],
          },
          theme: {
            primaryColor: page.theme?.primaryColor || '#3B82F6',
            secondaryColor: page.theme?.secondaryColor || '#1E40AF',
            backgroundColor: page.theme?.backgroundColor || '#FFFFFF',
            textColor: page.theme?.textColor || '#1F2937',
          },
          elements: frontendElements,
          subpages: frontendSubpages,
        });

        setCurrentPageSlug(page.slug);
        setPageStatus(page.status || 'draft');
        setIsLoading(false);
      },
      onError: () => {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to load page data',
        });
        setIsLoading(false);
      },
    },
  );

  useEffect(() => {
    if (isEditModeActual && pageId) {
      setIsLoading(true);
      fetchLeadPage({ params: {}, body: {} });
    }
  }, [isEditModeActual, pageId, fetchLeadPage]);

  useEffect(() => {
    setEditingElement(null);
  }, [selectedPage]);

  const handleSettingsClick = useCallback(() => {
    setIsSettingsOpen(true);
  }, []);

  const handleViewLive = useCallback(() => {
    let targetSlug = currentPageSlug;

    if (selectedPage === 'Main Page') {
      targetSlug = currentPageSlug;
    } else {
      const subpages = form.getValues('subpages') || [];
      const selectedSubpage = subpages.find((sp: any) => sp.pageName === selectedPage);
      targetSlug = selectedSubpage?.slug || null;
    }

    if (targetSlug) {
      const liveUrl = `${window.location.origin}/p/${targetSlug}`;
      window.open(liveUrl, '_blank');
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Cannot view live page: slug not found',
      });
    }
  }, [currentPageSlug, selectedPage, form, toast]);

  const handleBackClick = useCallback(() => {
    router.push('/lead-pages');
  }, [router]);

  const handleResetCanvas = useCallback(() => {
    const elementsCount = form.getValues('elements').length;

    if (elementsCount === 0) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to reset the canvas? This will remove all ${elementsCount} element${
        elementsCount === 1 ? '' : 's'
      } and cannot be undone.`,
    );

    if (confirmed) {
      form.reset({ elements: [] });
      setEditingElement(null);
      setSelectedElement(null);
    }
  }, [form]);

  const handleBackgroundClick = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;

    if (
      target.hasAttribute('data-canvas-background') ||
      target.hasAttribute('data-frame-background') ||
      target.hasAttribute('data-droppable-area')
    ) {
      setSelectedElement(null);
    }
  }, []);

  const submitLeadPageFormData = useCallback(() => {
    const elements = form.getValues('elements');

    if (!elements || elements.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please add at least one element to your lead page',
      });
      return;
    }

    if (!isEditModeActual) {
      form.setValue('title', 'My Lead Page');
    }

    const currentTitle = form.getValues('title') || 'My Lead Page';
    const subpages = form.getValues('subpages') || [];

    const basePageData = {
      title: currentTitle,
      description: 'Generated lead page',
      elements: elements.map((element, index) => ({
        type: element.type,
        config: element.config,
        position: {
          order: index,
        },
        styles: {},
      })),
      subpages: subpages.map((subpage) => ({
        id: (subpage as LeadsPageSlug).id,
        slug: (subpage as LeadsPageSlug).slug,
        pageName: (subpage as LeadsPageSlug).pageName,
        description: (subpage as LeadsPageSlug).description,
        seo: (subpage as LeadsPageSlug).seo || {},
        settings: (subpage as LeadsPageSlug).settings || {},
        theme: {
          primaryColor: (subpage as LeadsPageSlug).theme?.primaryColor || '#3B82F6',
          secondaryColor: (subpage as LeadsPageSlug).theme?.secondaryColor || '#1E40AF',
          backgroundColor: (subpage as LeadsPageSlug).theme?.backgroundColor || '#FFFFFF',
          textColor: (subpage as LeadsPageSlug).theme?.textColor || '#1F2937',
        },
        elements: ((subpage as LeadsPageSlug).elements || []).map((element, index: number) => ({
          type: element.type,
          config: element.config,
          position: {
            order: index,
          },
          styles: {},
        })),
      })),
      seo: {
        title: form.getValues('seo')?.title || currentTitle,
        description: form.getValues('seo')?.description || 'Generated lead page',
        keywords: form.getValues('seo')?.keywords || [],
      },
      settings: {
        analytics: {},
      },
      theme: {
        primaryColor: form.getValues('theme')?.primaryColor || '#3B82F6',
        secondaryColor: form.getValues('theme')?.secondaryColor || '#1E40AF',
        backgroundColor: form.getValues('theme')?.backgroundColor || '#FFFFFF',
        textColor: form.getValues('theme')?.textColor || '#1F2937',
      },
    };

    if (isEditModeActual && pageId) {
      const updateData: UpdateLeadPageDto = basePageData;
      updateLeadPage({ params: {}, body: updateData });
    } else {
      const createData: CreateLeadPageDto = {
        ...basePageData,
        slug: `my-lead-page-${Date.now()}`,
      };
      createLeadPage({ params: {}, body: createData });
    }
  }, [form, isEditModeActual, pageId, toast, updateLeadPage, createLeadPage]);

  const handleLeadPageFormSubmission = useCallback(
    async (e?: React.FormEvent) => {
      if (e) {
        e.preventDefault();
      }

      form.setValue('title', 'My Lead Page');

      const isValid = await form.trigger();

      if (isValid) {
        submitLeadPageFormData();
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Please fix form errors before publishing',
        });
      }
    },
    [form, submitLeadPageFormData, toast],
  );

  const watchedElements = useWatch({
    control: form.control,
    name: 'elements',
  });

  const watchedSubpages = useWatch({
    control: form.control,
    name: 'subpages',
  });

  const watchedActivePageElements = useMemo<LeadsPageElement[]>(() => {
    if (selectedPage === 'Main Page') {
      return watchedElements ?? [];
    }

    return watchedSubpages?.find((sp) => sp.pageName === selectedPage)?.elements ?? [];
  }, [selectedPage, watchedElements, watchedSubpages]);

  const onElementsUpdate = useCallback(
    (newElements: LeadsPageElement[]) => {
      if (selectedPage === 'Main Page') {
        form.setValue('elements', newElements, { shouldDirty: true });
      } else {
        const subpages = form.getValues('subpages');

        const updatedSubpages = subpages.map((subpage) => {
          if (subpage.pageName === selectedPage) {
            return {
              ...subpage,
              elements: newElements,
            };
          }
          return subpage;
        });

        form.setValue('subpages', updatedSubpages, { shouldDirty: true });
      }
    },
    [form, selectedPage],
  );

  const onDragEnd = useCallback(
    (result: DropResult<string>) => {
      const { source, destination, draggableId } = result;
      if (!destination) return;

      const elements = Array.from(form.getValues('elements'));

      const isDraggingFromSidebar = source.droppableId === 'SIDEBAR';
      const isDroppingToCanvas = destination.droppableId === 'CANVAS';

      if (isDraggingFromSidebar && isDroppingToCanvas) {
        const newElement: LeadsPageElement = {
          id: crypto.randomUUID(),
          type: draggableId as LeadsPageElementTypeEnum,
          config: defaultConfigMap[draggableId as LeadsPageElementTypeEnum],
        } as LeadsPageElement;

        elements.splice(destination.index, 0, newElement);
        onElementsUpdate(elements);

        return;
      }

      if (source.droppableId === 'CANVAS' && destination.droppableId === 'CANVAS') {
        const [moved] = elements.splice(source.index, 1);
        elements.splice(destination.index, 0, moved);
        onElementsUpdate(elements);
      }
    },
    [onElementsUpdate],
  );

  const { mutate: generateElementCopyDirect } = useApiMutation<
    Response<GenerateElementCopyDirectResponse>,
    GenerateElementCopyDirectRequest
  >('/lead-pages/generate-element-copy-direct', 'POST', {
    onSuccess: (response, variables) => {
      const { element } = response.data;

      // Update the specific element in the form
      const subpages = form.getValues('subpages') || [];
      const updatedSubpages = subpages.map((sp) => {
        // Find the subpage that contains this element
        const hasElement = sp.elements.some((el) => el.id === element.id);
        if (hasElement) {
          return {
            ...sp,
            elements: sp.elements.map((el) => {
              if (el.id === element.id) {
                return {
                  ...el,
                  config: element.config,
                };
              }
              return el;
            }),
          };
        }
        return sp;
      });

      form.setValue('subpages', updatedSubpages, { shouldDirty: true });

      // Remove this element from the generating set
      setGeneratingCopyForSubpageElements((prev) => {
        const newSet = new Set(prev);
        newSet.delete(element.id);
        return newSet;
      });
    },
    onError: (error, variables) => {
      // Remove this element from the generating set even on error
      setGeneratingCopyForSubpageElements((prev) => {
        const newSet = new Set(prev);
        newSet.delete(variables.body.elementData.id);
        return newSet;
      });
      console.error('Failed to generate copy for element:', error);
    },
  });

  const { mutate: generateElementCopy } = useApiMutation<Response<GenerateCopyResponse>, GenerateCopyRequest>(
    '/lead-pages/generate-copy',
    'POST',
    {
      onSuccess: (response, variables) => {
        if (response.data) {
          setCopyGenerationDialog((prev) => ({
            ...prev,
            suggestions: response.data.suggestions,
            contextSource: response.data.contextSource,
          }));
        }
        setGeneratingCopyForElement(null);
      },
      onError: (error) => {
        setCopyGenerationDialog((prev) => ({
          ...prev,
          suggestions: {
            error: 'Failed to generate copy suggestions. Please try again.',
            rawResponse: error.message,
          },
          contextSource: 'none',
        }));
        setGeneratingCopyForElement(null);
      },
    },
  );

  const deepMergeSuggestions = useCallback(
    (existing: CopySuggestions, newSuggestions: CopySuggestions): CopySuggestions => {
      if (!existing) return newSuggestions;
      if (!newSuggestions) return existing;

      const merged = JSON.parse(JSON.stringify(existing));

      const merge = (target: any, source: any) => {
        for (const key in source) {
          if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
            if (!target[key]) target[key] = {};
            merge(target[key], source[key]);
          } else {
            target[key] = source[key];
          }
        }
      };

      merge(merged, newSuggestions);
      return merged as CopySuggestions;
    },
    [],
  );

  const { mutate: regenerateFieldCopy } = useApiMutation<Response<GenerateCopyResponse>, GenerateCopyRequest>(
    '/lead-pages/generate-copy',
    'POST',
    {
      onSuccess: (response) => {
        setCopyGenerationDialog((prev) => ({
          ...prev,
          suggestions:
            prev.suggestions &&
            response.data?.suggestions &&
            !('error' in prev.suggestions) &&
            !('error' in response.data.suggestions)
              ? deepMergeSuggestions(
                  prev.suggestions as CopySuggestions,
                  response.data.suggestions as CopySuggestions,
                )
              : response.data?.suggestions || prev.suggestions,
        }));
        setRegeneratingField(null);
      },
      onError: (error) => {
        showErrorToast(error);
        setRegeneratingField(null);
      },
    },
  );

  const handleGenerateCopy = useCallback(
    (element: LeadsPageElement) => {
      setGeneratingCopyForElement(element.id);

      setCopyGenerationDialog({
        isOpen: true,
        element,
        suggestions: null,
        contextSource: 'none',
      });

      generateElementCopy({
        params: {},
        body: {
          elementType: element.type,
          elementConfig: element.config,
        },
      });
    },
    [generateElementCopy],
  );

  const handleApplySuggestion = useCallback(
    (field: string, value: string) => {
      if (!copyGenerationDialog.element) return;

      const element = copyGenerationDialog.element;
      const fieldPath = field.split('.');

      const updateElementConfig = (config: any) => {
        const newConfig = JSON.parse(JSON.stringify(config));
        let current = newConfig;

        for (let i = 0; i < fieldPath.length - 1; i++) {
          if (!current[fieldPath[i]]) current[fieldPath[i]] = {};
          current = current[fieldPath[i]];
        }
        current[fieldPath[fieldPath.length - 1]] = value;

        return newConfig;
      };

      if (selectedPage === 'Main Page') {
        const elements = form.getValues('elements') || [];
        const updatedElements = elements.map((el) => {
          if (el.id === element.id) {
            return { ...el, config: updateElementConfig(el.config) };
          }
          return el;
        });
        form.setValue('elements', updatedElements, { shouldDirty: true });
      } else {
        const subpages = form.getValues('subpages') || [];
        const updatedSubpages = subpages.map((subpage) => {
          if (subpage.pageName === selectedPage) {
            const updatedElements = (subpage.elements || []).map((el) => {
              if (el.id === element.id) {
                return { ...el, config: updateElementConfig(el.config) };
              }
              return el;
            });
            return { ...subpage, elements: updatedElements };
          }
          return subpage;
        });
        form.setValue('subpages', updatedSubpages, { shouldDirty: true });
      }

      toast({
        title: 'Applied!',
        description: `Updated ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`,
      });
    },
    [copyGenerationDialog.element, selectedPage, form, toast],
  );

  const handleGenerateCopyForSubpageElements = useCallback(
    async (subpageName: string, subpageContext: string) => {
      const subpages = form.getValues('subpages') || [];
      const subpage = subpages.find((sp) => sp.pageName === subpageName);

      if (!subpage || !subpage.elements) return;

      const elementsNeedingCopy = subpage.elements.filter((element) => {
        const elementTypesWithCopy = [
          LeadsPageElementTypeEnum.Header,
          LeadsPageElementTypeEnum.Form,
          LeadsPageElementTypeEnum.Reviews,
          LeadsPageElementTypeEnum.FAQ,
          LeadsPageElementTypeEnum.Video,
          LeadsPageElementTypeEnum.Footer,
        ];
        return elementTypesWithCopy.includes(element.type);
      });

      if (elementsNeedingCopy.length === 0) {
        toast({
          title: 'No elements to update',
          description: 'This subpage has no elements that need AI copy generation.',
        });
        return;
      }

      setSubpageCopyContext(subpageContext);
      const elementIds = new Set(elementsNeedingCopy.map((el) => el.id));
      setGeneratingCopyForSubpageElements(elementIds);

      // Check if the page is published (has an ID)
      const isPublished = Boolean(pageId);

      // Start parallel API calls for each element
      const copyPromises = elementsNeedingCopy.map((element) => {
        const requestData: GenerateElementCopyDirectRequest = {
          elementData: {
            id: element.id,
            type: element.type,
            config: element.config,
          },
          context: subpageContext,
        };

        // Add appropriate IDs based on publish state
        if (isPublished && pageId) {
          requestData.leadPageId = pageId || undefined;
          // Note: We don't have elementId for unpublished subpage elements
        }

        return generateElementCopyDirect({
          params: {},
          body: requestData,
        });
      });

      try {
        await Promise.allSettled(copyPromises);
      } catch (error) {
        // This shouldn't happen with Promise.allSettled, but just in case
        console.error('Error in copy generation:', error);
      }
    },
    [form, toast, pageId, generateElementCopyDirect],
  );

  const handleRegenerateForField = useCallback(
    (field: string) => {
      if (!copyGenerationDialog.element) return;

      setRegeneratingField(field);
      regenerateFieldCopy({
        params: {},
        body: {
          elementType: copyGenerationDialog.element.type,
          elementConfig: copyGenerationDialog.element.config,
          specificField: field,
          isRegenerateRequest: true,
          context: `Regenerate suggestions specifically for the "${field}" field`,
        },
      });
    },
    [copyGenerationDialog.element, regenerateFieldCopy],
  );

  const closeCopyGenerationDialog = useCallback(() => {
    setCopyGenerationDialog({
      isOpen: false,
      element: null,
      suggestions: null,
      contextSource: 'none',
    });
    setGeneratingCopyForElement(null);
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen overflow-hidden">
        <LeadPageBuilderHeader
          onSaveOrUpdateForm={() => {}}
          onResetCanvas={handleResetCanvas}
          onSettingsClick={handleSettingsClick}
          onViewLive={handleViewLive}
          onBackClick={handleBackClick}
          creatingPage={false}
          updatingPage={false}
          editMode={isEditModeActual}
          selectedDevice={selectedDevice}
          onDeviceChange={setSelectedDevice}
          leadsPageForm={form}
          currentPageName={getCurrentPageName()}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading page data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col h-screen overflow-hidden">
        <LeadPageBuilderHeader
          onSaveOrUpdateForm={handleLeadPageFormSubmission}
          onResetCanvas={handleResetCanvas}
          onSettingsClick={handleSettingsClick}
          onViewLive={handleViewLive}
          onBackClick={handleBackClick}
          creatingPage={creatingPage}
          updatingPage={updatingPage}
          editMode={isEditModeActual}
          selectedDevice={selectedDevice}
          onDeviceChange={setSelectedDevice}
          leadsPageForm={form}
          currentPageName={getCurrentPageName()}
        />
        <LeadPageBuilderLayout>
          <DragDropContext onDragEnd={onDragEnd}>
            {editingElement ? (
              <ElementEditor
                key={editingElement.id}
                form={form}
                onClose={() => setEditingElement(null)}
                editingElement={editingElement}
                selectedPage={selectedPage}
              />
            ) : (
              <LeadPageElementSidebar form={form} selectedPage={selectedPage} />
            )}
            <LeadPageCanvasArea
              form={form}
              activePageElements={watchedActivePageElements}
              handleBackgroundClick={handleBackgroundClick}
              selectedElement={selectedElement}
              setSelectedElement={setSelectedElement}
              selectedDevice={selectedDevice}
              editingElement={editingElement}
              setEditingElement={setEditingElement}
              selectedPage={selectedPage}
              setSelectedPage={setSelectedPage}
              onGenerateCopy={handleGenerateCopy}
              generatingCopyForElement={generatingCopyForElement}
              onGenerateCopyForSubpage={handleGenerateCopyForSubpageElements}
              generatingCopyForSubpageElements={generatingCopyForSubpageElements}
            />
          </DragDropContext>
        </LeadPageBuilderLayout>
      </div>

      <LeadPageSettingsSheet
        isOpen={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        form={form}
        selectedPage={selectedPage}
        currentPageSlug={currentPageSlug}
        onUpdateSettings={handlePageSettingsUpdate}
        onDeleteSubpage={handleDeleteSubpage}
        isUpdating={pageStatus === 'published' && (updatingSettings || updatingSubpageSettings)}
        isDeleting={deletingSubpage}
      />

      <CopyGenerationDialog
        isOpen={copyGenerationDialog.isOpen}
        onClose={closeCopyGenerationDialog}
        element={copyGenerationDialog.element}
        suggestions={copyGenerationDialog.suggestions}
        contextSource={copyGenerationDialog.contextSource}
        onApplySuggestion={handleApplySuggestion}
        onRegenerateForField={handleRegenerateForField}
        isRegenerating={regeneratingField}
      />
    </>
  );
};

export default LeadPageBuilderWorkspace;
