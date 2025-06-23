'use client';

import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useToast } from '@/components/ui/use-toast';
import { LuLayoutTemplate, LuSettings2, LuCode2 } from 'react-icons/lu';
import { RiDragMove2Line } from 'react-icons/ri';
import { HiOutlineTemplate, HiOutlineHome } from 'react-icons/hi';
import { IoTextOutline, IoMailOutline } from 'react-icons/io5';
import { BsListCheck } from 'react-icons/bs';
import { FiPhone, FiCalendar } from 'react-icons/fi';
import { ElementPreview } from './elementPreviews';
import { ElementProperties, ElementType } from './elementProperties';
import { Eye } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useApiMutation, useApiQuery } from '@/hooks/useApi';
import { useErrorToast } from '@/hooks/useErrorToast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Check, Copy } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Response } from '@/interfaces/response';
import { TwilioCredentials } from '@/interfaces/twilio';
import { FormResponse } from '@/interfaces/form';
import { mapElementType } from '@/utils';
import { ContactList } from '@/interfaces/job';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StepsConfigDialog } from './stepsConfigDialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Info } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { TeamSummary } from '@/interfaces/team';
import { TextRemindersConfig } from './textRemindersConfig';

const formSchema = z.object({
  name: z.string().min(2, 'Form name must be at least 2 characters'),
  webhookUrl: z.string().url().optional().or(z.literal('')),
  complianceMessage: z.string().min(1, 'Compliance message is required'),
  elements: z.array(
    z.object({
      id: z.string(),
      type: z.enum(['text', 'email', 'multipleChoice', 'phone', 'calendar', 'address']),
      label: z.string(),
      required: z.boolean(),
      placeholder: z.string().optional(),
      options: z.array(z.string()).optional(),
      stepNumber: z.number().optional(),
      calendarConfig: z
        .object({
          duration: z.number(),
          description: z.string(),
          availableDays: z.array(z.number()),
          availableHours: z.object({
            start: z.string(),
            end: z.string(),
          }),
          locationType: z.string().optional(),
          locationValue: z.string().optional(),
          teamScheduling: z
            .object({
              enabled: z.boolean().default(false),
              teamId: z.string().optional(),
            })
            .optional(),
        })
        .optional(),
      isLink: z.boolean().optional(),
      linkUrl: z.string().url().optional().or(z.literal('')),
      linkTarget: z.string().optional(),
      addressConfig: z
        .object({
          showStreet2: z.boolean().optional(),
          requireState: z.boolean().optional(),
          requireZip: z.boolean().optional(),
          requireCountry: z.boolean().optional(),
        })
        .optional(),
    }),
  ),
  settings: z.object({
    submitButtonText: z.string().min(1, 'Submit button text is required'),
    successMessage: z.string().min(1, 'Success message is required'),
    redirectUrl: z.string().url().optional().or(z.literal('')),
    showTitle: z.boolean().optional(),
    description: z.string().optional(),
    popup: z
      .object({
        enabled: z.boolean(),
        delay: z.number().min(1).max(60),
      })
      .optional(),
    trackingPixels: z.record(z.string(), z.string()).optional(),
    confirmationTrackingPixel: z.string().optional(),
    textReminders: z
      .array(
        z.object({
          id: z.string(),
          timing: z.object({
            value: z.number().min(1).max(72),
            unit: z.enum(['minutes', 'hours', 'days']),
            type: z.enum(['before']),
          }),
          message: z.string().min(1, 'Reminder message is required'),
          enabled: z.boolean().default(true),
        }),
      )
      .optional(),
  }),
  contactListId: z.string().optional().nullable(),
});

type FormElement = z.infer<typeof formSchema>['elements'][0];

const ELEMENT_TYPES = [
  {
    type: 'text',
    label: 'Text Input',
    icon: IoTextOutline,
    description: 'Single line text input field',
  },
  {
    type: 'email',
    label: 'Email Input',
    icon: IoMailOutline,
    description: 'Email address input with validation',
  },
  {
    type: 'multipleChoice',
    label: 'Multiple Choice',
    icon: BsListCheck,
    description: 'Multiple choice selection field',
  },
  {
    type: 'phone',
    label: 'Phone Number',
    icon: FiPhone,
    description: 'Phone number input with validation',
  },
  {
    type: 'calendar',
    label: 'Calendar Booking',
    icon: FiCalendar,
    description: 'Meeting scheduler component',
  },
  {
    type: 'address',
    label: 'Address Input',
    icon: HiOutlineHome,
    description: 'Full address input with multiple fields',
  },
];

const FORM_TEMPLATES = [
  {
    id: 'basic',
    name: 'Basic Contact',
    icon: HiOutlineTemplate,
    description: 'Name, email, phone, and message fields',
    elements: [
      {
        id: crypto.randomUUID(),
        type: 'text' as const,
        label: 'Full Name',
        required: true,
        placeholder: 'Enter your full name',
      },
      {
        id: crypto.randomUUID(),
        type: 'email' as const,
        label: 'Email Address',
        required: true,
        placeholder: 'your@email.com',
      },
      {
        id: crypto.randomUUID(),
        type: 'phone' as const,
        label: 'Phone Number',
        required: true,
        placeholder: '(555) 000-0000',
      },
    ],
  },
  {
    id: 'consultation',
    name: 'Consultation Booking',
    icon: HiOutlineTemplate,
    description: 'Contact info with calendar booking',
    elements: [
      {
        id: crypto.randomUUID(),
        type: 'text' as const,
        label: 'Full Name',
        required: true,
        placeholder: 'Enter your full name',
      },
      {
        id: crypto.randomUUID(),
        type: 'email' as const,
        label: 'Email Address',
        required: true,
        placeholder: 'your@email.com',
      },
      {
        id: crypto.randomUUID(),
        type: 'phone' as const,
        label: 'Phone Number',
        required: true,
        placeholder: '(555) 000-0000',
      },
      {
        id: crypto.randomUUID(),
        type: 'calendar' as const,
        label: 'Schedule Consultation',
        required: true,
        calendarConfig: {
          duration: 30,
          description: 'Book a consultation call with our team',
          availableDays: [0, 1, 2, 3, 4, 5, 6],
          availableHours: {
            start: '09:00',
            end: '17:00',
          },
        },
      },
    ],
  },
  {
    id: 'survey',
    name: 'Feedback Survey',
    icon: HiOutlineTemplate,
    description: 'Multiple choice questions with contact info',
    elements: [
      {
        id: crypto.randomUUID(),
        type: 'text' as const,
        label: 'Full Name',
        required: true,
      },
      {
        id: crypto.randomUUID(),
        type: 'email' as const,
        label: 'Email Address',
        required: true,
      },
      {
        id: crypto.randomUUID(),
        type: 'multipleChoice' as const,
        label: 'How did you hear about us?',
        required: true,
        options: ['Search Engine', 'Social Media', 'Friend/Referral', 'Advertisement', 'Other'],
      },
      {
        id: crypto.randomUUID(),
        type: 'multipleChoice' as const,
        label: 'What best describes your needs?',
        required: true,
        options: ['Product Information', 'Sales Inquiry', 'Technical Support', 'Partnership Opportunity'],
      },
    ],
  },
  {
    id: 'minimal',
    name: 'Quick Lead',
    icon: HiOutlineTemplate,
    description: 'Just name and phone number',
    elements: [
      {
        id: crypto.randomUUID(),
        type: 'text' as const,
        label: 'Name',
        required: true,
        placeholder: 'Enter your name',
      },
      {
        id: crypto.randomUUID(),
        type: 'phone' as const,
        label: 'Phone Number',
        required: true,
        placeholder: '(555) 000-0000',
      },
    ],
  },
];

const COLOR_THEMES = [
  {
    id: 'blue',
    name: 'Ocean Blue',
    colors: {
      primary: '#3B82F6',
      secondary: '#60A5FA',
    },
  },
  {
    id: 'green',
    name: 'Forest Green',
    colors: {
      primary: '#10B981',
      secondary: '#34D399',
    },
  },
  {
    id: 'purple',
    name: 'Royal Purple',
    colors: {
      primary: '#8B5CF6',
      secondary: '#A78BFA',
    },
  },
];

export default function FormBuilder({ editMode = false }: { editMode?: boolean }) {
  const router = useRouter();
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const { toast } = useToast();
  const [selectedTheme, setSelectedTheme] = useState(COLOR_THEMES[0]);
  const [embedCode, setEmbedCode] = useState<string>('');
  const [popupCode, setPopupCode] = useState<string>('');
  const [showEmbedDialog, setShowEmbedDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showTwilioAlert, setShowTwilioAlert] = useState(false);
  const [stepsDialogOpen, setStepsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('embed');
  const [smsBannerDismissed, setSmsBannerDismissed] = useState(false);
  const queryClient = useQueryClient();

  const params = useParams();
  const formId = params.id as string;

  const { data: formData, isFetching: isFormLoading } = useApiQuery<Response<FormResponse>>(
    ['form', formId],
    `/forms/${formId}`,
    {
      enabled: editMode,
    },
  );

  const contactLists = useApiQuery<Response<ContactList[]>>(['contact-lists'], '/contacts');

  const teamsList = useApiQuery<Response<TeamSummary[]>>(['teams'], '/teams');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      name: formData?.data?.form.name ?? '',
      complianceMessage:
        formData?.data?.form.settings.complianceMessage ??
        "You've agreed to receive text messages. Reply 'STOP' if you'd like to no longer receive text messages.",
      elements: formData?.data?.form.elements
        ? formData?.data?.form.elements.map((element, index) => ({
            id: element.id,
            type: mapElementType(element.type),
            label: element.label,
            required: element.required,
            placeholder: element.placeholder,
            order: index,
            options: element.settings?.options?.map((opt) => opt.value),
            stepNumber: element.stepNumber,
            ...(element.type === 'calendar'
              ? {
                  calendarConfig: {
                    duration: element.settings?.meetingDuration ?? 30,
                    description: element.settings?.meetingDescription ?? '',
                    availableDays: element.settings?.availableDays ?? [0, 1, 2, 3, 4, 5, 6],
                    availableHours: {
                      start: element.settings?.availableHours?.start ?? '09:00',
                      end: element.settings?.availableHours?.end ?? '17:00',
                    },
                    locationType: (element.settings as any)?.locationType ?? 'none',
                    locationValue: (element.settings as any)?.locationValue ?? '',
                    teamScheduling: {
                      enabled: (element.settings as any)?.teamScheduling?.enabled ?? false,
                      teamId: (element.settings as any)?.teamScheduling?.teamId,
                    },
                  },
                }
              : {}),
            ...(element.type === 'address'
              ? {
                  addressConfig: {
                    showStreet2: element.settings?.showStreet2 ?? false,
                    requireState: element.settings?.requireState ?? false,
                    requireZip: element.settings?.requireZip ?? false,
                    requireCountry: element.settings?.requireCountry ?? false,
                  },
                }
              : {}),
            ...(element.type === 'text'
              ? {
                  isLink: element.settings?.isLink ?? false,
                  linkUrl: element.settings?.linkUrl ?? '',
                  linkTarget: element.settings?.linkTarget ?? '',
                }
              : {}),
          }))
        : [],
      settings: {
        submitButtonText: formData?.data?.form.settings.submitButtonText ?? 'Submit Form',
        successMessage:
          formData?.data?.form.settings.successMessage ??
          "Thank you for your submission! We'll be in touch soon.",
        redirectUrl: formData?.data?.form.settings.redirectUrl ?? '',
        showTitle: formData?.data?.form.settings.showTitle ?? true,
        description: formData?.data?.form.settings.description ?? '',
        popup: formData?.data?.form.settings.popup ?? {
          enabled: false,
          delay: 3,
        },
        trackingPixels: formData?.data?.form.settings.trackingPixels ?? {},
        confirmationTrackingPixel: formData?.data?.form.settings.confirmationTrackingPixel ?? '',
        textReminders: formData?.data?.form.settings.textReminders ?? [],
      },
      webhookUrl: formData?.data?.form.settings.webhookUrl ?? '',
      contactListId: formData?.data?.form.contactListId ?? null,
    },
  });

  console.log(form.formState.errors);

  const showErrorToast = useErrorToast();

  const { mutate: createForm, isPending: creatingForm } = useApiMutation('/forms', 'POST', {
    onSuccess(response: {
      data: {
        embedCode: string;
        popupCode: string;
        form: any;
      };
    }) {
      toast({
        title: 'Form created successfully!',
        description: 'Your lead capture form has been created.',
      });
      setEmbedCode(response.data.embedCode);
      setPopupCode(response.data.popupCode);
      setShowEmbedDialog(true);

      // Invalidate the forms query to refresh the dashboard
      queryClient.invalidateQueries({ queryKey: ['forms'] });
    },
    onError(error) {
      showErrorToast(error);
    },
  });

  const { mutate: updateForm, isPending: updatingForm } = useApiMutation(`/forms/${formId}`, 'PUT', {
    onSuccess() {
      toast({
        title: 'Form Updated',
        description: 'Your form has been updated successfully.',
      });

      // Invalidate the forms list query to refresh the dashboard
      queryClient.invalidateQueries({ queryKey: ['forms'] });

      // Invalidate the specific form query to refresh the form data when editing
      queryClient.invalidateQueries({ queryKey: ['form', formId] });
    },
    onError(error) {
      showErrorToast(error);
    },
  });

  const { data: twilioSettings, isFetching: isTwilioSettingsLoading } = useApiQuery<
    Response<TwilioCredentials>
  >(['twilio-settings'], '/settings/twilio');

  useEffect(() => {
    if (!isTwilioSettingsLoading && (!twilioSettings?.data || !twilioSettings.data?.isActive)) {
      setShowTwilioAlert(true);
    }
  }, [twilioSettings, isTwilioSettingsLoading]);

  const dismissSmsBanner = () => {
    setSmsBannerDismissed(true);
  };

  useEffect(() => {
    if (editMode) {
      setSelectedTheme(
        COLOR_THEMES.find(
          (theme) =>
            theme.colors.primary === formData?.data?.form.theme.primary &&
            theme.colors.secondary === formData?.data?.form.theme.secondary,
        ) ?? COLOR_THEMES[0],
      );
    }
  }, [editMode, formData]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    const payload = {
      name: data.name,
      elements: data.elements.map((element, index) => ({
        id: element.id,
        type: element.type,
        label: element.label,
        required: element.required,
        placeholder: element.placeholder,
        order: index,
        stepNumber: element.stepNumber || Math.floor(index / 2) + 1,
        settings:
          element.type === 'calendar'
            ? {
                meetingDuration: element.calendarConfig?.duration,
                meetingDescription: element.calendarConfig?.description,
                availableDays: element.calendarConfig?.availableDays,
                availableHours: {
                  start: element.calendarConfig?.availableHours?.start,
                  end: element.calendarConfig?.availableHours?.end,
                },
                locationType: element.calendarConfig?.locationType,
                locationValue: element.calendarConfig?.locationValue,
                teamScheduling: element.calendarConfig?.teamScheduling,
              }
            : element.type === 'multipleChoice'
            ? {
                options: element.options,
              }
            : element.type === 'text' && element.isLink
            ? {
                isLink: true,
                linkUrl: element.linkUrl,
                linkTarget: element.linkTarget,
              }
            : element.type === 'address'
            ? {
                showStreet2: element.addressConfig?.showStreet2,
                requireState: element.addressConfig?.requireState,
                requireZip: element.addressConfig?.requireZip,
                requireCountry: element.addressConfig?.requireCountry,
              }
            : undefined,
      })),
      theme: {
        primary: selectedTheme.colors.primary,
        secondary: selectedTheme.colors.secondary,
      },
      settings: {
        complianceMessage: data.complianceMessage,
        submitButtonText: data.settings.submitButtonText,
        successMessage: data.settings.successMessage,
        redirectUrl: data.settings.redirectUrl,
        webhookUrl: data.webhookUrl,
        showTitle: data.settings.showTitle,
        description: data.settings.description,
        popup: data.settings.popup,
        trackingPixels: data.settings.trackingPixels,
        confirmationTrackingPixel: data.settings.confirmationTrackingPixel,
        textReminders: data.settings.textReminders,
      },
      contactListId: data.contactListId,
    };

    if (editMode) {
      updateForm({ params: {}, body: payload });
    } else {
      createForm({ params: {}, body: payload });
    }
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) return;

    const elements = Array.from(form.getValues('elements'));
    const [reorderedItem] = elements.splice(result.source.index, 1);
    elements.splice(result.destination.index, 0, reorderedItem);

    form.setValue('elements', elements);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const elementType = e.dataTransfer.getData('element_type');

    const newElement = {
      id: crypto.randomUUID(),
      type: elementType as 'text' | 'multipleChoice' | 'phone' | 'calendar',
      label: `New ${elementType} field`,
      required: false,
      placeholder: elementType !== 'calendar' ? `Enter ${elementType}` : undefined,
      options: elementType === 'multipleChoice' ? ['Option 1', 'Option 2'] : undefined,
      calendarConfig:
        elementType === 'calendar'
          ? {
              duration: 30,
              description: 'Schedule a meeting',
              availableDays: [0, 1, 2, 3, 4, 5, 6],
              availableHours: {
                start: '09:00',
                end: '17:00',
              },
              teamScheduling: {
                enabled: false,
                teamId: undefined,
              },
            }
          : undefined,
    };

    const currentElements = form.getValues('elements');
    form.setValue('elements', [...currentElements, newElement]);
  };

  const updateElement = (id: string, updates: Partial<FormElement>) => {
    const elements = form.getValues('elements');
    const elementIndex = elements.findIndex((el) => el.id === id);

    if (elementIndex !== -1) {
      const updatedElements = [...elements];
      updatedElements[elementIndex] = {
        ...updatedElements[elementIndex],
        ...updates,
      };
      form.setValue('elements', updatedElements);
    }
  };

  const deleteElement = (id: string) => {
    const elements = form.getValues('elements');
    const filteredElements = elements.filter((el) => el.id !== id);
    form.setValue('elements', filteredElements);
    setSelectedElement(null);
  };

  // Add this function to handle clicks outside elements
  const handleBackgroundClick = (e: React.MouseEvent) => {
    // Check if the click was directly on the droppable area
    if ((e.target as HTMLElement).getAttribute('data-droppable-area') === 'true') {
      setSelectedElement(null);
    }
  };

  const applyTemplate = (template: (typeof FORM_TEMPLATES)[0]) => {
    // Clear selected element before applying template
    setSelectedElement(null);
    form.setValue('elements', template.elements);
    toast({
      title: 'Template Applied',
      description: `Applied the ${template.name} template to your form.`,
    });
  };

  // Add this useEffect to update CSS variables when theme changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-primary', selectedTheme.colors.primary);
    root.style.setProperty('--theme-secondary', selectedTheme.colors.secondary);
  }, [selectedTheme]);

  const handlePreviewClick = () => {
    const elements = form.getValues('elements');

    if (elements.length === 0) {
      toast({
        title: 'Cannot Preview Empty Form',
        description: 'Please add at least one element to preview the form.',
        variant: 'destructive',
      });
      return;
    }

    // Create preview data with step numbers
    const previewData = {
      name: form.getValues('name'),
      elements: elements.map((element, index) => ({
        ...element,
        stepNumber: element.stepNumber || Math.floor(index / 2) + 1,
        settings: {
          isLink: element.isLink,
          linkUrl: element.linkUrl,
          linkTarget: element.linkTarget,
        },
      })),
      theme: selectedTheme,
      complianceMessage: form.getValues('complianceMessage'),
      showTitle: form.getValues('settings.showTitle'),
      description: form.getValues('settings.description'),
    };

    // Store preview data in localStorage
    localStorage.setItem('formPreview', JSON.stringify(previewData));

    // Open preview in new tab
    window.open('/preview', '_blank');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveSteps = (
    stepConfig: { [key: string]: number },
    trackingPixels: { [key: string]: string },
  ) => {
    // Get current elements
    const elements = form.getValues('elements');

    // Create updated elements array with step numbers
    const updatedElements = elements.map((element) => ({
      ...element,
      stepNumber: stepConfig[element.id] || 1,
    }));

    // Update the form with the updated elements and tracking pixels
    form.setValue('elements', updatedElements);
    form.setValue('settings.trackingPixels', trackingPixels);
  };

  if (isTwilioSettingsLoading || isFormLoading) {
    return (
      <div className="w-full">
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-2">
            <div className="h-9 w-48 bg-muted animate-pulse rounded-md" />
            <div className="h-5 w-64 bg-muted/60 animate-pulse rounded-md" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-32 border bg-muted/60 animate-pulse rounded-md" />
            <div className="h-10 w-28 bg-primary/10 animate-pulse rounded-md" />
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6 h-[calc(100vh-12rem)] bg-gradient-to-b from-muted/50 to-muted/30 rounded-lg">
          {/* Left Sidebar Skeleton */}
          <div className="col-span-3 bg-background/60 backdrop-blur rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-background">
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 bg-primary/10 animate-pulse rounded-md" />
                <div className="h-5 w-32 bg-muted animate-pulse rounded-md" />
              </div>
            </div>
            <div className="divide-y">
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="p-3 border rounded-lg space-y-2 hover:border-primary/10 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-md bg-primary/5 w-8 h-8 animate-pulse" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-24 bg-muted animate-pulse rounded-sm" />
                        <div className="h-3 w-32 bg-muted/60 animate-pulse rounded-sm" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 space-y-3">
                <div className="h-4 w-20 bg-muted/60 animate-pulse rounded-sm mb-4" />
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-3 border rounded-lg space-y-2 hover:border-primary/10 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-md bg-primary/5 w-8 h-8 animate-pulse" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-28 bg-muted animate-pulse rounded-sm" />
                        <div className="h-3 w-36 bg-muted/60 animate-pulse rounded-sm" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Center Content Skeleton */}
          <div className="col-span-6 bg-background/60 backdrop-blur rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-background">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-4 w-20 bg-muted/60 animate-pulse rounded-sm" />
                  <div className="h-5 px-2 w-24 bg-yellow-500/10 animate-pulse rounded-full" />
                </div>
                <div className="h-10 w-full bg-muted/40 animate-pulse rounded-md border" />
                <div className="h-3 w-48 bg-muted/60 animate-pulse rounded-sm" />
              </div>
            </div>
            <div className="p-6">
              <div className="h-[400px] border-2 border-dashed rounded-lg bg-background/40 flex flex-col items-center justify-center">
                <div className="p-4 rounded-full bg-primary/10 animate-pulse mb-4 w-16 h-16" />
                <div className="h-6 w-40 bg-muted animate-pulse rounded-md mb-2" />
                <div className="h-4 w-64 bg-muted/60 animate-pulse rounded-md" />
              </div>
            </div>
          </div>

          {/* Right Sidebar Skeleton */}
          <div className="col-span-3 bg-background/60 backdrop-blur rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-background">
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 bg-primary/10 animate-pulse rounded-md" />
                <div className="h-5 w-24 bg-muted animate-pulse rounded-md" />
              </div>
            </div>
            <div className="p-4 space-y-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 w-32 bg-muted animate-pulse rounded-sm" />
                  <div className="h-10 w-full bg-muted/40 animate-pulse rounded-md border" />
                  <div className="h-3 w-48 bg-muted/60 animate-pulse rounded-sm" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <AlertDialog open={showTwilioAlert} onOpenChange={setShowTwilioAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>SMS Configuration Recommendation</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p className="font-medium text-amber-500">
                It's recommended to configure Twilio settings for full functionality.
              </p>
              <p>Lead forms work best with SMS capabilities to:</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Send automated SMS responses to form submissions</li>
                <li>Include SMS follow-up sequences</li>
                <li>Engage with leads through text messaging</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row">
            <AlertDialogCancel
              onClick={() => {
                setShowTwilioAlert(false);
              }}
            >
              Continue to Form Builder
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                router.push('/settings?tab=sms');
                setShowTwilioAlert(false);
              }}
              className="gap-2"
            >
              Configure Twilio Settings
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {!isTwilioSettingsLoading &&
        (!twilioSettings?.data || !twilioSettings.data?.isActive) &&
        !smsBannerDismissed && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-md flex items-start">
            <div className="text-amber-500 mr-3 mt-0.5">
              <Info size={18} />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-medium text-amber-800">Limited SMS Functionality</h4>
              <p className="text-xs text-amber-700 mt-0.5">
                Without Twilio configuration, SMS features will be disabled.{' '}
                <button
                  onClick={() => router.push('/settings?tab=sms')}
                  className="text-amber-800 underline font-medium"
                >
                  Configure SMS settings
                </button>
              </p>
            </div>
            <button
              onClick={dismissSmsBanner}
              className="text-amber-500 hover:text-amber-700 transition-colors ml-2"
              aria-label="Dismiss SMS banner"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Form Builder</h1>
          <p className="text-muted-foreground">Create and customize your lead capture form</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handlePreviewClick} className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Preview Form
          </Button>
          <Button
            form="lead-form"
            onClick={form.handleSubmit(onSubmit)}
            loading={creatingForm || updatingForm}
          >
            {editMode ? 'Update Form' : 'Save Form'}
          </Button>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-12 gap-6 h-[calc(100vh-12rem)] rounded-lg">
            <Card className="col-span-3 overflow-hidden bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-y-auto">
              <div className="p-4 border-b bg-background">
                <div className="flex items-center gap-2 text-primary">
                  <LuLayoutTemplate className="w-5 h-5" />
                  <h3 className="font-semibold">Form Elements</h3>
                </div>
              </div>
              <div className="divide-y">
                <div className="p-4 space-y-3">
                  {ELEMENT_TYPES.map((element) => (
                    <div
                      key={element.type}
                      className="group relative p-3 border rounded-lg cursor-pointer hover:border-primary/50 hover:shadow-sm hover:bg-background transition-all duration-200"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('element_type', element.type);
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-md bg-primary/10 text-primary">
                          <element.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{element.label}</p>
                          <p className="text-xs text-muted-foreground">{element.description}</p>
                        </div>
                        <RiDragMove2Line className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  ))}
                </div>

                {form.watch('elements').length > 0 && (
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm text-muted-foreground">Form Steps</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setStepsDialogOpen(true)}
                        className="h-7 px-2 text-xs"
                        type="button"
                      >
                        Configure
                      </Button>
                    </div>

                    {(() => {
                      const elements = form.watch('elements');
                      const maxStep = Math.max(...elements.map((e) => e.stepNumber || 1).concat([1]));
                      const stepCounts = elements.reduce((acc, element) => {
                        const step = element.stepNumber || 1;
                        acc[step] = (acc[step] || 0) + 1;
                        return acc;
                      }, {} as Record<number, number>);

                      return (
                        <div className="space-y-2">
                          {Array.from({ length: maxStep }, (_, i) => i + 1).map((stepNum) => (
                            <div
                              key={stepNum}
                              className="flex items-center justify-between p-2 bg-muted/30 rounded-md"
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 bg-primary/20 text-primary rounded-full flex items-center justify-center text-xs font-medium">
                                  {stepNum}
                                </div>
                                <span className="text-xs font-medium">Step {stepNum}</span>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {stepCounts[stepNum] || 0} fields
                              </span>
                            </div>
                          ))}

                          {(() => {
                            const trackingPixels = form.watch('settings.trackingPixels') || {};
                            const confirmationPixel = form.watch('settings.confirmationTrackingPixel') || '';
                            const activeStepPixels = Object.keys(trackingPixels).filter((step) =>
                              trackingPixels[step].trim(),
                            );
                            const hasConfirmationPixel = confirmationPixel.trim().length > 0;
                            const totalActivePixels =
                              activeStepPixels.length + (hasConfirmationPixel ? 1 : 0);

                            if (totalActivePixels > 0) {
                              return (
                                <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-950/30 rounded-md">
                                  <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                                    <LuCode2 className="w-3 h-3" />
                                    <span>
                                      Tracking: {activeStepPixels.length} step
                                      {activeStepPixels.length === 1 ? '' : 's'}
                                      {hasConfirmationPixel && <> + confirmation</>}
                                    </span>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>
                      );
                    })()}
                  </div>
                )}

                <div className="p-4 space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground mb-2">Templates</h4>
                  {FORM_TEMPLATES.map((template) => (
                    <div
                      key={template.id}
                      className="group relative p-3 border rounded-lg cursor-pointer hover:border-primary/50 hover:shadow-sm hover:bg-background transition-all duration-200"
                      onClick={() => applyTemplate(template)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-md bg-primary/10 text-primary">
                          <template.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{template.name}</p>
                          <p className="text-xs text-muted-foreground">{template.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground mb-2">Color Theme</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {COLOR_THEMES.map((theme) => (
                      <div
                        key={theme.id}
                        className={`p-3 border rounded-lg cursor-pointer hover:border-primary/50 transition-all duration-200 ${
                          selectedTheme.id === theme.id ? 'border-primary bg-primary/5' : ''
                        }`}
                        onClick={() => setSelectedTheme(theme)}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: theme.colors.primary }}
                          />
                          <span className="text-sm font-medium">{theme.name}</span>
                        </div>
                        <div className="flex gap-1">
                          {Object.entries(theme.colors).map(([key, color]) => (
                            <div
                              key={key}
                              className="h-1 flex-1 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card
              className="col-span-6 overflow-hidden bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-y-auto"
              style={
                {
                  '--form-accent-color': 'var(--theme-primary)',
                  '--form-accent-color-light': 'var(--theme-secondary)',
                } as React.CSSProperties
              }
            >
              <div className="p-4 border-b bg-background space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-2 mb-1">
                        <FormLabel className="text-sm text-muted-foreground">Form Name</FormLabel>
                        {field.value ? (
                          <div className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            {field.value}
                          </div>
                        ) : (
                          <div className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-600">
                            Untitled Form
                          </div>
                        )}
                      </div>
                      <FormControl>
                        <Input
                          placeholder="Enter form name..."
                          {...field}
                          className="text-lg font-medium border bg-transparent focus-visible:ring-1 px-3 h-auto"
                        />
                      </FormControl>
                      <FormDescription className="text-xs">
                        This name will be displayed at the top of your form
                      </FormDescription>
                      <FormMessage />
                      <div className="mt-2">
                        <FormField
                          control={form.control}
                          name="settings.showTitle"
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="showTitle"
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                              <label
                                htmlFor="showTitle"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                              >
                                Show form title on embedded form
                              </label>
                            </div>
                          )}
                        />
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="settings.description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Form Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter a description for your form (optional)"
                          {...field}
                          className="resize-none"
                          rows={3}
                        />
                      </FormControl>
                      <FormDescription className="text-xs">
                        This description will appear below the form title.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="p-6">
                <DragDropContext onDragEnd={onDragEnd}>
                  <Droppable droppableId="form-elements">
                    {(provided) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="space-y-4 min-h-[200px]"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={onDrop}
                        onClick={handleBackgroundClick}
                        data-droppable-area="true"
                      >
                        {form.watch('elements').length === 0 ? (
                          <div
                            className="h-[400px] flex flex-col items-center justify-center text-center border-2 border-dashed rounded-lg bg-background/40"
                            data-droppable-area="true"
                          >
                            <div className="p-4 rounded-full bg-primary/10 text-primary mb-4">
                              <LuLayoutTemplate className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-medium mb-2">Start Building Your Form</h3>
                            <p className="text-sm text-muted-foreground max-w-[280px]">
                              Drag and drop elements from the left sidebar to create your form
                            </p>
                          </div>
                        ) : (
                          form.watch('elements').map((element, index) => (
                            <Draggable key={element.id} draggableId={element.id} index={index}>
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedElement(element.id);
                                  }}
                                  className={`p-4 border rounded-lg hover:border-primary/50 hover:shadow-sm transition-all duration-200 bg-background ${
                                    selectedElement === element.id
                                      ? 'border-primary bg-primary/5 shadow-sm'
                                      : ''
                                  }`}
                                >
                                  <ElementPreview element={element} />
                                </div>
                              )}
                            </Draggable>
                          ))
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              </div>
            </Card>

            {/* Right Sidebar - Properties */}
            <Card className="col-span-3 overflow-hidden bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-y-auto">
              <div className="p-4 border-b bg-background">
                <div className="flex items-center gap-2 text-primary">
                  <LuSettings2 className="w-5 h-5" />
                  <h3 className="font-semibold">Properties</h3>
                </div>
              </div>
              <div className="p-2">
                {selectedElement ? (
                  <ElementProperties
                    element={
                      form.getValues('elements').find((el) => el.id === selectedElement) as ElementType
                    }
                    onUpdate={updateElement as (id: string, updates: Partial<ElementType>) => void}
                    onDelete={deleteElement}
                    onBack={() => setSelectedElement(null)}
                  />
                ) : (
                  <div className="space-y-6">
                    <FormField
                      control={form.control}
                      name="webhookUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Webhook URL</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://your-webhook.com/endpoint"
                              className="text-sm bg-background"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Receive form submissions in real-time
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="complianceMessage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Compliance Message</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Enter compliance message..."
                              className="text-sm min-h-[100px] bg-background"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="settings.submitButtonText"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Submit Button Text</FormLabel>
                          <FormControl>
                            <Input placeholder="Submit" className="text-sm bg-background" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="settings.successMessage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Success Message</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Thank you for submitting the form!"
                              className="text-sm min-h-[80px] bg-background"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Message shown after successful form submission
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="settings.redirectUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Redirect URL</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://your-website.com/thank-you"
                              className="text-sm bg-background"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Redirect users after form submission (optional)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="settings.confirmationTrackingPixel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium flex items-center gap-2">
                            <LuCode2 className="w-4 h-4" />
                            Confirmation Tracking Pixel
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Paste your tracking pixel code here..."
                              className="text-sm min-h-[120px] bg-background font-mono"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            This code executes when the form is successfully submitted. No redirect required.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">Popup Settings</h3>
                      <div className="bg-muted/50 p-4 rounded-lg space-y-4">
                        <FormField
                          control={form.control}
                          name="settings.popup.enabled"
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="popupEnabled"
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                              <label
                                htmlFor="popupEnabled"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                              >
                                Enable popup form
                              </label>
                            </div>
                          )}
                        />

                        {form.watch('settings.popup.enabled') && (
                          <FormField
                            control={form.control}
                            name="settings.popup.delay"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm font-medium">Popup Delay (seconds)</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="1"
                                    max="60"
                                    className="text-sm bg-background"
                                    {...field}
                                    onChange={(e) => {
                                      const value = parseInt(e.target.value);
                                      if (value >= 1 && value <= 60) {
                                        field.onChange(value);
                                      }
                                    }}
                                  />
                                </FormControl>
                                <FormDescription className="text-xs">
                                  Time in seconds before the popup appears (1-60)
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}
                      </div>
                    </div>

                    <div className="space-y-4 mt-6">
                      <TextRemindersConfig
                        reminders={form.watch('settings.textReminders') || []}
                        onRemindersChange={(reminders) => {
                          form.setValue('settings.textReminders', reminders, {
                            shouldValidate: true,
                          });
                        }}
                        hasCalendarElement={form
                          .watch('elements')
                          .some((element) => element.type === 'calendar')}
                      />
                    </div>

                    <div className="mt-6">
                      {Number(contactLists.data?.data?.length) > 0 && (
                        <FormField
                          control={form.control}
                          name="contactListId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Contact List (Optional)</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value ?? ''}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a contact list" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {contactLists.data?.data?.map((list) => (
                                    <SelectItem key={list.id} value={list.id}>
                                      {list.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Choose a list where you want to save the submissions
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </form>
      </Form>

      <Dialog open={showEmbedDialog} onOpenChange={setShowEmbedDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Your Form is Ready!</DialogTitle>
            <DialogDescription>Choose how you want to add this form to your website.</DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="embed" className="w-full" onValueChange={setActiveTab}>
            {form.watch('settings.popup.enabled') ? (
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="embed" className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-code"
                  >
                    <polyline points="16 18 22 12 16 6"></polyline>
                    <polyline points="8 6 2 12 8 18"></polyline>
                  </svg>
                  Embed Form
                </TabsTrigger>
                <TabsTrigger value="popup" className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-maximize-2"
                  >
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <polyline points="9 21 3 21 3 15"></polyline>
                    <line x1="21" y1="3" x2="14" y2="10"></line>
                    <line x1="3" y1="21" x2="10" y2="14"></line>
                  </svg>
                  Popup Form
                </TabsTrigger>
              </TabsList>
            ) : (
              <div className="mb-4">{/* No heading needed here as the content already has one */}</div>
            )}

            <TabsContent value="embed" className="mt-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium">Embed Code</h3>
                    <p className="text-xs text-muted-foreground">
                      Add this code to your website where you want the form to appear.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleCopyCode} className="h-8 gap-2">
                    {copied && activeTab === 'embed' ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </div>
                <div className="relative">
                  <div className="max-h-[200px] overflow-y-auto rounded-lg bg-muted border p-4">
                    <code className="text-xs whitespace-pre-wrap break-all">{embedCode}</code>
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3 flex items-start gap-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-blue-500 mt-0.5"
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 16v-4"></path>
                    <path d="M12 8h.01"></path>
                  </svg>
                  <div className="text-xs text-blue-700 dark:text-blue-300">
                    <p>This code creates an embedded form that will appear directly on your page.</p>
                    <p className="mt-1">
                      Simply paste this code into your HTML where you want the form to appear.
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>

            {form.watch('settings.popup.enabled') && (
              <TabsContent value="popup" className="mt-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium">Popup Code</h3>
                      <p className="text-xs text-muted-foreground">
                        Add this code to your page header to show the form as a popup after{' '}
                        {form.watch('settings.popup.delay') || 3} seconds.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(popupCode);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                        toast({
                          title: 'Copied!',
                          description: 'Popup code copied to clipboard',
                        });
                      }}
                      className="h-8 gap-2"
                    >
                      {copied && activeTab === 'popup' ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy Code
                        </>
                      )}
                    </Button>
                  </div>
                  <div className="relative">
                    <div className="max-h-[200px] overflow-y-auto rounded-lg bg-muted border p-4">
                      <code className="text-xs whitespace-pre-wrap break-all">{popupCode}</code>
                    </div>
                  </div>

                  <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-3 flex items-start gap-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-amber-500 mt-0.5"
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <path d="M12 16v-4"></path>
                      <path d="M12 8h.01"></path>
                    </svg>
                    <div className="text-xs text-amber-700 dark:text-amber-300">
                      <p>
                        This code creates a popup that appears after {form.watch('settings.popup.delay') || 3}{' '}
                        seconds.
                      </p>
                      <p className="mt-1">
                        Add this script to your page's{' '}
                        <code className="bg-amber-100 dark:bg-amber-900 px-1 rounded">&lt;head&gt;</code>{' '}
                        section for best results.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            )}
          </Tabs>

          <div className="flex justify-end mt-4">
            <Button
              onClick={() => {
                setShowEmbedDialog(false);
                router.push(`/lead-forms/${editMode ? formId : ''}`);
              }}
            >
              Go to Form Dashboard
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <StepsConfigDialog
        open={stepsDialogOpen}
        onOpenChange={setStepsDialogOpen}
        elements={form.watch('elements')}
        trackingPixels={form.watch('settings.trackingPixels')}
        onSaveSteps={handleSaveSteps}
      />
    </div>
  );
}
