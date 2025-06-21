'use client';

import { useCallback, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { LeadsPageFormSchema } from './schema';
import LeadPageBuilderHeader from './lead-page-builder-page-header';
import LeadPageElementSidebar from './lead-page-element-sidebar';
import LeadPageBuilderLayout from './lead-page-builder-layout';
import LeadPageCanvasArea from './lead-page-canvas-area';
import LeadPageSettingsSheet from './lead-page-settings-sheet';
import { LeadsPageElement, LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import defaultConfigMap from './elements/default-config-map';
import ElementEditor from './element-editor';
import { useApiMutation } from '@/hooks/useApi';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { LeadPagePreviewProvider } from './context/lead-page-preview-context';

interface Props {
  isEditMode?: boolean;
}

interface LeadPage {
  id: string;
  title: string;
  slug: string;
  description?: string;
  elements: LeadsPageElement[];
  seo?: {
    title: string;
    description: string;
    keywords: string[];
  };
  settings?: {
    favicon?: string;
    analytics?: {
      googleAnalytics?: string;
      facebookPixel?: string;
    };
  };
  theme?: {
    primaryColor: string;
    fontFamily: string;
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

interface CreateLeadPageDto {
  title: string;
  slug: string;
  description?: string;
  elements: CreateLeadPageElementDto[];
  seo?: {
    title: string;
    description: string;
    keywords: string[];
  };
  settings?: {
    favicon?: string;
    analytics?: {
      googleAnalytics?: string;
      facebookPixel?: string;
    };
  };
  theme?: {
    primaryColor: string;
    fontFamily: string;
  };
}

interface UpdateLeadPageDto {
  title: string;
  description?: string;
  elements: CreateLeadPageElementDto[];
  seo?: {
    title: string;
    description: string;
    keywords: string[];
  };
  settings?: {
    favicon?: string;
    analytics?: {
      googleAnalytics?: string;
      facebookPixel?: string;
    };
  };
  theme?: {
    primaryColor: string;
    fontFamily: string;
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

  const router = useRouter();
  const searchParams = useSearchParams();
  const pageId = searchParams.get('id');
  const isEditModeActual = Boolean(pageId);

  const form = useForm<z.infer<typeof LeadsPageFormSchema>>({
    resolver: zodResolver(LeadsPageFormSchema),
    defaultValues: {
      title: 'My Lead Page',
      elements: [],
    },
  });

  const { mutate: createLeadPage, isPending: creatingPage } = useApiMutation<
    Response<LeadPage>,
    CreateLeadPageDto
  >('/lead-pages', 'POST', {
    onSuccess: (response) => {
      console.log('Create success:', response);
      console.log('Page status:', response.data.status);
      const publicUrl = `${window.location.origin}/p/${response.data.slug}`;
      toast.success(`Lead page created and published successfully! View at: ${publicUrl}`);
      router.push(`/lead-pages/builder?id=${response.data.id}`);
    },
    onError: (error) => {
      console.error('Create error:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.meta?.errors?.[0] || 'Failed to create and publish lead page');
    },
  });

  const { mutate: updateLeadPage, isPending: updatingPage } = useApiMutation<
    Response<LeadPage>,
    UpdateLeadPageDto
  >(pageId ? `/lead-pages/${pageId}` : '', 'PUT', {
    onSuccess: () => {
      toast.success('Lead page updated successfully!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.meta?.errors?.[0] || 'Failed to update lead page');
    },
  });

  const { mutate: fetchLeadPage } = useApiMutation<Response<LeadPage>, {}>(
    pageId ? `/lead-pages/${pageId}` : '',
    'GET',
    {
      onSuccess: (response) => {
        const page = response.data;
        console.log('Loaded page data:', page);

        const frontendElements: LeadsPageElement[] = page.elements.map((element: any) => ({
          id: element.id || crypto.randomUUID(),
          type: element.type as LeadsPageElementTypeEnum,
          config: element.config,
        }));

        form.reset({
          title: page.title,
          elements: frontendElements,
        });

        setCurrentPageSlug(page.slug);
        setIsLoading(false);
      },
      onError: (error) => {
        console.error('Failed to load page:', error);
        toast.error('Failed to load page data');
        setIsLoading(false);
      },
    },
  );

  useEffect(() => {
    if (isEditModeActual && pageId) {
      console.log('Loading existing page:', pageId);
      setIsLoading(true);
      fetchLeadPage({ params: {}, body: {} });
    }
  }, [isEditModeActual, pageId, fetchLeadPage]);

  const handleSettingsClick = useCallback(() => {
    setIsSettingsOpen(true);
  }, []);

  const handleViewLive = useCallback(() => {
    if (currentPageSlug) {
      const liveUrl = `${window.location.origin}/p/${currentPageSlug}`;
      window.open(liveUrl, '_blank');
    }
  }, [currentPageSlug]);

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
    console.log('Submit function called');
    const elements = form.getValues('elements');
    console.log('Elements:', elements);

    if (elements.length === 0) {
      toast.error('Please add at least one element to your lead page');
      return;
    }

    if (!isEditModeActual) {
      form.setValue('title', 'My Lead Page');
    }

    const currentTitle = form.getValues('title') || 'My Lead Page';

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
      seo: {
        title: currentTitle,
        description: 'Generated lead page',
        keywords: [],
      },
      settings: {
        analytics: {},
      },
      theme: {
        primaryColor: '#3b82f6',
        fontFamily: 'Inter',
      },
    };

    console.log('Is edit mode:', isEditModeActual, 'Page ID:', pageId);

    if (isEditModeActual && pageId) {
      console.log('Updating lead page');
      const updateData: UpdateLeadPageDto = basePageData;
      console.log('Update data:', updateData);
      updateLeadPage({ params: {}, body: updateData });
    } else {
      console.log('Creating lead page');
      const createData: CreateLeadPageDto = {
        ...basePageData,
        slug: `my-lead-page-${Date.now()}`,
      };
      console.log('Create data:', createData);
      createLeadPage({ params: {}, body: createData });
    }
  }, [form, isEditModeActual, pageId, createLeadPage, updateLeadPage]);

  const handleLeadPageFormSubmission = useCallback(
    async (e?: React.FormEvent) => {
      console.log('Form submission handler called');
      if (e) {
        e.preventDefault();
      }

      form.setValue('title', 'My Lead Page');

      const isValid = await form.trigger();
      console.log('Form validation result:', isValid);

      if (isValid) {
        submitLeadPageFormData();
      } else {
        console.log('Form validation errors:', form.formState.errors);
        toast.error('Please fix form errors before publishing');
      }
    },
    [form, submitLeadPageFormData],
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
        form.setValue('elements', elements);

        return;
      }

      if (source.droppableId === 'CANVAS' && destination.droppableId === 'CANVAS') {
        const [moved] = elements.splice(source.index, 1);
        elements.splice(destination.index, 0, moved);
        form.setValue('elements', elements);
      }
    },
    [form],
  );

  if (isLoading) {
    return (
      <LeadPagePreviewProvider>
        <div className="flex flex-col h-screen overflow-hidden">
          <LeadPageBuilderHeader
            onSaveOrUpdateForm={() => {}}
            onResetCanvas={handleResetCanvas}
            onSettingsClick={handleSettingsClick}
            onViewLive={handleViewLive}
            creatingPage={false}
            updatingPage={false}
            editMode={isEditModeActual}
            selectedDevice={selectedDevice}
            onDeviceChange={setSelectedDevice}
          />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading page data...</p>
            </div>
          </div>
        </div>
      </LeadPagePreviewProvider>
    );
  }

  return (
    <LeadPagePreviewProvider>
      <div className="flex flex-col h-screen overflow-hidden">
        <LeadPageBuilderHeader
          onSaveOrUpdateForm={handleLeadPageFormSubmission}
          onResetCanvas={handleResetCanvas}
          onSettingsClick={handleSettingsClick}
          onViewLive={handleViewLive}
          creatingPage={creatingPage}
          updatingPage={updatingPage}
          editMode={isEditModeActual}
          selectedDevice={selectedDevice}
          onDeviceChange={setSelectedDevice}
        />
        <LeadPageBuilderLayout>
          <DragDropContext onDragEnd={onDragEnd}>
            {editingElement ? (
              <ElementEditor
                key={editingElement.id}
                form={form}
                onClose={() => setEditingElement(null)}
                editingElement={editingElement}
              />
            ) : (
              <LeadPageElementSidebar form={form} />
            )}
            <LeadPageCanvasArea
              form={form}
              handleBackgroundClick={handleBackgroundClick}
              selectedElement={selectedElement}
              setSelectedElement={setSelectedElement}
              selectedDevice={selectedDevice}
              editingElement={editingElement}
              setEditingElement={setEditingElement}
            />
          </DragDropContext>
        </LeadPageBuilderLayout>
      </div>

      <LeadPageSettingsSheet isOpen={isSettingsOpen} onOpenChange={setIsSettingsOpen} form={form} />
    </LeadPagePreviewProvider>
  );
};

export default LeadPageBuilderWorkspace;
