import { useEffect, useState } from 'react';
import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';

import { FormElementConfigSchema } from '../../schema';
import { useLeadPagePreview } from '../../context/lead-page-preview-context';

import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Props {
  form: UseFormReturn<z.infer<typeof FormElementConfigSchema>>;
}

const FormElementFormFields: React.FC<Props> = ({ form }) => {
  type Tab = 'form' | 'thankyou-content';

  const [activeTab, setActiveTab] = useState<Tab>('form');
  const { showThankYouContent, setShowThankYouContent } = useLeadPagePreview();

  // Sync tab with context state
  useEffect(() => {
    setActiveTab(showThankYouContent ? 'thankyou-content' : 'form');
  }, [showThankYouContent]);

  // Sync tab with context state
  useEffect(() => {
    return () => {
      setShowThankYouContent(false);
    };
  }, [setShowThankYouContent]);

  return (
    <Tabs
      defaultValue="active"
      value={activeTab}
      onValueChange={(value) => setActiveTab(value as 'form' | 'thankyou-content')}
      className="w-full"
    >
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="form" onClick={() => setShowThankYouContent(false)}>
          Form
        </TabsTrigger>
        <TabsTrigger value="thankyou-content" onClick={() => setShowThankYouContent(true)}>
          Thank you Content
        </TabsTrigger>
      </TabsList>

      {/* Form Tab */}
      <TabsContent value="form" className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Form Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter form title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Enter form description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="useDefaultForm"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between">
              <FormLabel>Use Default Form</FormLabel>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </TabsContent>

      {/* Thank You Content Tab */}
      <TabsContent value="thankyou-content" className="space-y-4">
        <FormField
          control={form.control}
          name="thankyouContent.title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="thankyouContent.description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Enter description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="thankyouContent.buttonText"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Button Text</FormLabel>
              <FormControl>
                <Input placeholder="Enter button text" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </TabsContent>
    </Tabs>
  );
};

export default FormElementFormFields;
