'use client';

import * as React from 'react';
import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { MessageSquare, Send, Star, Gift, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useApiMutation } from '@/hooks/useApi';
import { useToast } from '@/components/ui/use-toast';
import { useErrorToast } from '@/hooks/useErrorToast';

const feedbackSchema = z.object({
  rating: z.number().min(1, 'Please provide a rating').max(5),
  feedbackText: z.string().min(1, 'Please provide feedback'),
  referralEmails: z
    .array(
      z.object({
        email: z
          .string()
          .optional()
          .refine((email) => {
            if (!email || email.trim() === '') return true;
            return z.string().email().safeParse(email).success;
          }, 'Please enter a valid email address'),
      }),
    )
    .optional(),
});

type FeedbackFormData = z.infer<typeof feedbackSchema>;

export default function FeedbackReferralButton() {
  const [isOpen, setIsOpen] = useState(false);

  const { toast } = useToast();
  const showErrorToast = useErrorToast();

  const form = useForm<FeedbackFormData>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      rating: 0,
      feedbackText: '',
      referralEmails: [{ email: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'referralEmails',
  });

  const { mutate: submitFeedback, isPending: isSubmittingFeedback } = useApiMutation('/feedback', 'POST', {
    onSuccess: () => {
      toast({
        title: 'Feedback Submitted',
        description: 'Thank you for your feedback! We appreciate your input.',
      });
      form.reset();
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  const onSubmit = (data: FeedbackFormData) => {
    submitFeedback({
      params: {},
      body: {
        feedbackText: data.feedbackText.trim(),
        rating: data.rating,
      },
    });

    const validEmails = data.referralEmails?.filter((item) => item.email && item.email.trim()) || [];
    if (validEmails.length > 0) {
      console.log(
        'Referrals submitted:',
        validEmails.map((item) => item.email),
      );
    }

    setIsOpen(false);
  };

  const addReferralEmail = () => {
    if (fields.length < 5) {
      append({ email: '' });
    }
  };

  const handleEmailKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter' && fields.length < 5) {
      e.preventDefault();
      addReferralEmail();
    }
  };

  return (
    <>
      <Button
        size="icon"
        className="fixed bottom-6 right-6 z-50 h-12 w-12 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 bg-primary hover:bg-primary/90"
        onClick={() => setIsOpen(true)}
      >
        <Gift className="h-5 w-5" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Quick Feedback
            </DialogTitle>
            <DialogDescription>Rate your experience and optionally invite friends</DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">How would you rate us?</FormLabel>
                    <FormControl>
                      <div className="flex gap-1 mt-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => field.onChange(star)}
                            className={cn(
                              'p-1 rounded transition-all hover:scale-110',
                              star <= field.value
                                ? 'text-yellow-400 hover:text-yellow-500'
                                : 'text-gray-300 hover:text-yellow-300',
                            )}
                          >
                            <Star className="h-6 w-6 fill-current" />
                          </button>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="feedbackText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Tell us what you think</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Share your thoughts, suggestions, or report any issues..."
                        className="min-h-[80px] resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Gift className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">
                      Invite friends <span className="text-muted-foreground">(optional)</span>
                    </span>
                  </div>
                  {fields.length < 5 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addReferralEmail}
                      className="h-7 text-xs px-2"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add
                    </Button>
                  )}
                </div>

                <div className="space-y-2">
                  {fields.map((field, index) => (
                    <FormField
                      key={field.id}
                      control={form.control}
                      name={`referralEmails.${index}.email`}
                      render={({ field: emailField }) => (
                        <FormItem>
                          <FormControl>
                            <div className="flex gap-2">
                              <Input
                                type="email"
                                placeholder={`friend${index + 1}@example.com`}
                                className="text-sm"
                                onKeyDown={(e) => handleEmailKeyDown(e, index)}
                                {...emailField}
                              />
                              {fields.length > 1 && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => remove(index)}
                                  className="h-9 w-9 p-0 flex-shrink-0"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={isSubmittingFeedback}>
                  <Send className="h-4 w-4 mr-2" />
                  {isSubmittingFeedback ? 'Sending...' : 'Submit'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
