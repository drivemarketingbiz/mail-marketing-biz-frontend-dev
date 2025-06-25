'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useErrorToast } from '@/hooks/useErrorToast';
import { z } from 'zod';
import { LeadsPageFormSchema, LeadsPageSlugSchema } from '../schema';
import { useForm, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LeadsPageElement, LeadsPageSlug } from '@/interfaces/leads-page';
import { useEffect } from 'react';

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  leadsPageForm: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
}

const CreateSlugDialog: React.FC<Props> = ({ isOpen, onOpenChange, leadsPageForm }) => {
  const form = useForm<z.infer<typeof LeadsPageSlugSchema>>({
    resolver: zodResolver(LeadsPageSlugSchema),
    defaultValues: {
      pageName: '',
      description: '',
      elements: [],
      slug: '',
    },
  });

  //const showErrorToast = useErrorToast();
  const { toast } = useToast();

  const onSubmit = (values: z.infer<typeof LeadsPageSlugSchema>) => {
    try {
      const { elements: copiedElements, subpages: existingSubpages } = leadsPageForm.getValues();

      const newSubpage = {
        ...values,
        elements: copiedElements,
      };

      leadsPageForm.setValue('subpages', [...existingSubpages, { ...newSubpage }]);
      handleSuccess();
    } catch (error) {
      console.log('Error: ', error);
    }
  };

  function handleSuccess() {
    toast({
      title: 'Page Created!',
      description: 'Your new version is ready. You can start customizing the content now.',
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a Subpage</DialogTitle>
          <DialogDescription>
            Create a new, customized version of this page by providing a name, short URL, and optional
            description to target a specific audience, goal, or topic.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Page Name */}
            <FormField
              control={form.control}
              name="pageName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Page Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="What should this page be called? (e.g. Services in New York)"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Slug */}
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Page Link (Slug)</FormLabel>
                  <FormControl>
                    <Input placeholder="Short URL like new-york-services" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Briefly explain what this page is about (e.g. targeted to NYC clients or summer promos)"
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="pt-2 flex justify-end">
              <Button type="submit">Create Subpage</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateSlugDialog;
