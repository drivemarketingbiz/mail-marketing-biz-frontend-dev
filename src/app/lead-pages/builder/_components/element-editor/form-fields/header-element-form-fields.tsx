import React from 'react';
import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';
import { HeaderElementConfigSchema } from '../../schema';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';
import { fileToBase64 } from '@/components/minimal-tiptap/utils';

type Props = {
  form: UseFormReturn<z.infer<typeof HeaderElementConfigSchema>>;
};

const HeaderElementFormFields: React.FC<Props> = ({ form }) => {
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

        form.setValue('logo.logoUrl', undefined);
        form.setValue('logo.logoFile', await fileToBase64(file));

        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    },
    [form],
  );

  const handleRemoveLogo = React.useCallback(() => {
    form.setValue('logo.logoFile', null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [form]);

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center justify-between">
              <span>Title</span>
              <span className="text-xs text-muted-foreground">{field.value?.length || 0}/120</span>
            </FormLabel>
            <FormControl>
              <Input placeholder="Enter title" {...field} maxLength={120} />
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
            <FormLabel className="flex items-center justify-between">
              <span>Subtitle</span>
              <span className="text-xs text-muted-foreground">{field.value?.length || 0}/250</span>
            </FormLabel>
            <FormControl>
              <Textarea
                placeholder="Enter subtitle"
                {...field}
                maxLength={250}
                className="resize-none"
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="logo.logoText"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center justify-between">
              <span>Logo Text</span>
              <span className="text-xs text-muted-foreground">{field.value?.length || 0}/30</span>
            </FormLabel>
            <FormControl>
              <Input placeholder="Enter logo text" {...field} maxLength={30} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="showLogo"
        render={({ field }) => (
          <FormItem className="flex items-center justify-between">
            <FormLabel>Show Logo</FormLabel>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {form.watch('showLogo') && (
        <>
          <div>
            {form.watch('logo.logoFile') ? (
              <div className="flex flex-row gap-3">
                <Button variant="outline" onClick={handleUploadClick} className="flex-1">
                  <Upload className="w-4 h-4 mr-2" />
                  Replace Logo
                </Button>
                <Button variant="destructive" onClick={handleRemoveLogo} className="">
                  Remove Logo
                </Button>
              </div>
            ) : (
              <>
                <Button variant="outline" onClick={handleUploadClick} className="flex-1 w-full">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Logo
                </Button>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              multiple
              className="hidden"
              onChange={handleFile}
            />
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
            name="logo.logoUrl"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder="Enter logo URL"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      form.setValue('logo.logoFile', undefined);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </div>
  );
};

export default HeaderElementFormFields;
