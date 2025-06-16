import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';

import { ImageElementConfigSchema } from '../../../schema';

import { Input } from '@/components/ui/input';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Props = {
  form: UseFormReturn<z.infer<typeof ImageElementConfigSchema>>;
};

const ImageElementFormFields: React.FC<Props> = ({ form }) => {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="src"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Image URL</FormLabel>
            <FormControl>
              <Input placeholder="Enter image URL" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="alt"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Alt Text</FormLabel>
            <FormControl>
              <Input placeholder="Enter alt text" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="uploadType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Upload Type</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select upload type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="upload">Upload</SelectItem>
                <SelectItem value="generate">Generate with AI</SelectItem>
                <SelectItem value="stock">Stock Photo</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      {form.watch('uploadType') === 'stock' && (
        <FormField
          control={form.control}
          name="stockKeywords"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Stock Keywords</FormLabel>
              <FormControl>
                <Input placeholder="Enter keywords for stock photos" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  );
};

export default ImageElementFormFields;
