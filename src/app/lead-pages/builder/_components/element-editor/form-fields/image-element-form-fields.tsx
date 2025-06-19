import React from 'react';
import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';

import { ImageElementConfigSchema } from '../../schema';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Upload } from 'lucide-react';
import { fileToBase64 } from '@/components/minimal-tiptap/utils';

type Props = {
  form: UseFormReturn<z.infer<typeof ImageElementConfigSchema>>;
};

const ImageElementFormFields: React.FC<Props> = ({ form }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFile = React.useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        if (!file.type.startsWith('image/')) {
          alert('Please select an image file');
          return;
        }

        if (file.size > 5 * 1024 * 1024) {
          alert('File size must be less than 5MB');
          return;
        }

        form.setValue('imageURL', undefined);
        form.setValue('imageFile', await fileToBase64(file));

        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    },
    [form],
  );

  const handleRemoveImage = React.useCallback(() => {
    form.setValue('imageFile', undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [form]);

  return (
    <div className="space-y-4">
      <div>
        {form.watch('imageFile') ? (
          <div className="flex flex-row gap-3">
            <Button variant="outline" onClick={handleUploadClick} className="flex-1">
              <Upload className="w-4 h-4 mr-2" />
              Replace Image
            </Button>
            <Button variant="destructive" onClick={handleRemoveImage} className="">
              Remove Image
            </Button>
          </div>
        ) : (
          <>
            <Button variant="outline" onClick={handleUploadClick} className="flex-1 w-full">
              <Upload className="w-4 h-4 mr-2" />
              Upload Image
            </Button>
          </>
        )}
        <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleFile} />
      </div>
      <div className="flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="h-px bg-border flex-1 w-20"></div>
          <span className="text-sm">or</span>
          <div className="h-px bg-border flex-1 w-20"></div>
        </div>
      </div>
      <FormField
        control={form.control}
        name="imageURL"
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <Input
                placeholder="Enter image URL"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  form.setValue('imageFile', undefined);
                }}
              />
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
    </div>
  );
};

export default ImageElementFormFields;
