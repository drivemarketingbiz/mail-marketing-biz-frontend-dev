import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';

import { ReviewsElementConfigSchema } from '../../../schema';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';

import { Plus, Star, Trash2 } from 'lucide-react';

type Props = {
  form: UseFormReturn<z.infer<typeof ReviewsElementConfigSchema>>;
};

const ReviewsElementFormFields: React.FC<Props> = ({ form }) => {
  const reviews = form.watch('reviews') || [];

  return (
    <div className="space-y-4">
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
        name="subtitle"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Section Subtitle</FormLabel>
            <FormControl>
              <Input placeholder="Enter section subtitle" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <FormLabel>Reviews</FormLabel>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              const currentReviews = form.getValues('reviews') || [];
              form.setValue('reviews', [...currentReviews, { name: '', comment: '', rating: 5, avatar: '' }]);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Review
          </Button>
        </div>
        {reviews.map((_, index) => (
          <div key={index} className="p-3 border rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Review {index + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  const currentReviews = form.getValues('reviews') || [];
                  form.setValue(
                    'reviews',
                    currentReviews.filter((_, i) => i !== index),
                  );
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <FormField
              control={form.control}
              name={`reviews.${index}.name`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter reviewer name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`reviews.${index}.comment`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comment</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter review text" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`reviews.${index}.rating`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => field.onChange(star)}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= field.value ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                            }`}
                          />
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
              name={`reviews.${index}.avatar`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avatar URL</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter avatar image URL" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ))}
      </div>
      <FormField
        control={form.control}
        name="averageRatingDisplay"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Average Rating Display</FormLabel>
            <FormControl>
              <Input placeholder="Enter Average Rating" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="reviewCountDisplay"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Review Count Display</FormLabel>
            <FormControl>
              <Input placeholder="Review Count Display" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default ReviewsElementFormFields;
