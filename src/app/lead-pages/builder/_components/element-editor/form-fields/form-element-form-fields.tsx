import { useEffect, useState } from 'react';
import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';
import { FormElementConfigSchema } from '../../schema';
import { useLeadPagePreview } from '../../context/lead-page-preview-context';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApiQuery } from '@/hooks/useApi';
import { Response } from '@/interfaces/response';
import { Loader2, Edit } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface Form {
  id: string;
  name: string;
  status: 'published';
  totalSubmissions: number;
  conversionRate: number;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  form: UseFormReturn<z.infer<typeof FormElementConfigSchema>>;
}

const FormElementFormFields: React.FC<Props> = ({ form }) => {
  type Tab = 'form' | 'thankyou-content';

  const [activeTab, setActiveTab] = useState<Tab>('form');
  const { showThankYouContent, setShowThankYouContent } = useLeadPagePreview();

  const { data: formsData, isFetching: isLoadingForms } = useApiQuery<Response<Form[]>>(['forms'], '/forms');

  const selectedFormId = form.watch('formId');

  useEffect(() => {
    setActiveTab(showThankYouContent ? 'thankyou-content' : 'form');
  }, [showThankYouContent]);

  useEffect(() => {
    return () => {
      setShowThankYouContent(false);
    };
  }, [setShowThankYouContent]);

  const activeForms = formsData?.data?.filter((f) => f.status === 'published') || [];

  useEffect(() => {
    if (activeForms.length === 1 && !selectedFormId && !isLoadingForms) {
      form.setValue('formId', activeForms[0].id);
    }
  }, [activeForms.length, selectedFormId, isLoadingForms, form]);

  return (
    <Tabs
      defaultValue="active"
      value={activeTab}
      onValueChange={(value) => setActiveTab(value as Tab)}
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

      <TabsContent value="form" className="space-y-4">
        {!isLoadingForms && activeForms.length === 0 ? (
          <div className="p-4 border rounded-lg bg-muted/50">
            <p className="text-sm text-muted-foreground mb-3">
              No published forms available. Create a form first to use it in your lead page.
            </p>
            <Link href="/lead-forms/builder" target="_blank" rel="noopener noreferrer" className="block">
              <Button size="sm" className="w-full">
                Create Your First Form
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <FormField
              control={form.control}
              name="formId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Form</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
                    disabled={isLoadingForms}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={isLoadingForms ? 'Loading forms...' : 'Select a form'} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {isLoadingForms ? (
                        <div className="flex items-center justify-center py-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      ) : (
                        activeForms.map((form) => (
                          <SelectItem key={form.id} value={form.id}>
                            {form.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedFormId && (
              <Link
                href={`/lead-forms/${selectedFormId}/edit`}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button variant="outline" size="sm" className="gap-2 w-full">
                  <Edit className="h-4 w-4" />
                  Edit Selected Form
                </Button>
              </Link>
            )}
          </>
        )}

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Section Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter section title" {...field} />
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
              <FormLabel>Section Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Enter section description" {...field} />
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
