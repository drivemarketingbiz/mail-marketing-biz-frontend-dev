'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useErrorToast } from '@/hooks/useErrorToast';
import { z } from 'zod';
import { LeadsPageSlugSchema } from '../schema';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const CreateSlugDialog: React.FC<Props> = ({ isOpen, onOpenChange }) => {
  const form = useForm<z.infer<typeof LeadsPageSlugSchema>>({
    resolver: zodResolver(LeadsPageSlugSchema),
    defaultValues: {
      pageName: '',
      description: '',
      elements: [],
      slug: '',
    },
  });

  const { toast } = useToast();
  const showErrorToast = useErrorToast();

  const onSubmit = (values: z.infer<typeof LeadsPageSlugSchema>) => {
    console.log('values', values);
    handleSuccess();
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
                    <Input placeholder="e.g. Services in New York" {...field} />
                  </FormControl>
                  <FormDescription>Name this page so it’s easy to recognize</FormDescription>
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
                    <Input placeholder="e.g. new-york-services" {...field} />
                  </FormControl>
                  <FormDescription>Used in the URL (e.g. /new-york-services). Use dashes.</FormDescription>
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
                      placeholder="e.g. Focused on New York clients or summer offers."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Tell us what this page is about — helps create better content.
                  </FormDescription>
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
