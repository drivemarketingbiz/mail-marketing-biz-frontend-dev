import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';

import { FormElementConfigSchema } from '../../../schema';

import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

interface Props {
  form: UseFormReturn<z.infer<typeof FormElementConfigSchema>>;
}

const FormElementFormFields: React.FC<Props> = ({ form }) => {
  return (
    <div className="space-y-4">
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
    </div>
  );
};

export default FormElementFormFields;
