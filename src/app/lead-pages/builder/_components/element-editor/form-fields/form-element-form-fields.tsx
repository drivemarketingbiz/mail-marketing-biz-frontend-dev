import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';

import { FormElementConfigSchema } from '../../schema';

import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useEffect, useState } from 'react';
import { useLeadPagePreview } from '../../context/lead-page-preview-context';

interface Props {
  form: UseFormReturn<z.infer<typeof FormElementConfigSchema>>;
}

const FormElementFormFields: React.FC<Props> = ({ form }) => {
  const [activeTab, setActiveTab] = useState<'form' | 'thankyou-content'>('form');
  const { showThankYouContent, setShowThankYouContent } = useLeadPagePreview();

  // Sync active tab with thank you section state
  useEffect(() => {
    setActiveTab(showThankYouContent ? 'thankyou-content' : 'form');
  }, [showThankYouContent]);

  // On unmount, reset thank you section visibility for safety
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

      {/*  */}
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
