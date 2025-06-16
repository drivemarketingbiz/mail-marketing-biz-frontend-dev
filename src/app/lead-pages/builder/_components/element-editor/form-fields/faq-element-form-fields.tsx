import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';

import { FAQElementConfigSchema } from '../../../schema';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

interface Props {
  form: UseFormReturn<z.infer<typeof FAQElementConfigSchema>>;
}

const FaqElementFormFields: React.FC<Props> = ({ form }) => {
  const questions = form.watch('questions') || [];

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Section Title</FormLabel>
            <FormControl>
              <Input placeholder="Enter FAQ section title" {...field} />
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
              <Input placeholder="Enter FAQ section subtitle" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <FormLabel>Questions</FormLabel>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              form.setValue('questions', [...questions, { question: '', answer: '' }]);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Question
          </Button>
        </div>
        {questions.map((_, index) => (
          <div key={index} className="p-3 border rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Question {index + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  const currentQuestions = questions || [];
                  form.setValue(
                    'questions',
                    currentQuestions.filter((_, i) => i !== index),
                  );
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <FormField
              control={form.control}
              name={`questions.${index}.question`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Question</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter question" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`questions.${index}.answer`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Answer</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter answer" {...field} />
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
        name="supportHeading"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Section Support Heading</FormLabel>
            <FormControl>
              <Input placeholder="Enter FAQ section support heading" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="supportButtonLabel"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Section Support Button Label</FormLabel>
            <FormControl>
              <Input placeholder="Enter FAQ section support button label" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default FaqElementFormFields;
