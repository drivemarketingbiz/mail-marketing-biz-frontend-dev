import React from 'react';
import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';

import { VideoElementConfigSchema } from '../../schema';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Upload } from 'lucide-react';
import { fileToBase64 } from '@/components/minimal-tiptap/utils';

type Props = {
  form: UseFormReturn<z.infer<typeof VideoElementConfigSchema>>;
};

const VideoElementFormFields: React.FC<Props> = ({ form }) => {
  const videoFileInputRef = React.useRef<HTMLInputElement>(null);
  const thumbnailFileInputRef = React.useRef<HTMLInputElement>(null);

  const handleVideoFileUploadClick = () => {
    videoFileInputRef.current?.click();
  };

  const handleThumbnailImageUpload = () => {
    thumbnailFileInputRef.current?.click();
  };

  const handleVideoFile = React.useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        if (!file.type.startsWith('video/')) {
          alert('Please select a video file');
          return;
        }

        if (file.size > 50 * 1024 * 1024) {
          alert('File size must be less than 50MB');
          return;
        }

        form.setValue('videoUrl', undefined);
        form.setValue('videoFile', await fileToBase64(file));

        if (videoFileInputRef.current) {
          videoFileInputRef.current.value = '';
        }
      }
    },
    [form],
  );

  const handleImageFile = React.useCallback(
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

        form.setValue('thumbnailUrl', undefined);
        form.setValue('thumbnailFile', await fileToBase64(file));

        if (thumbnailFileInputRef.current) {
          thumbnailFileInputRef.current.value = '';
        }
      }
    },
    [form],
  );

  const handleRemoveVideo = React.useCallback(() => {
    form.setValue('videoFile', undefined);
    if (videoFileInputRef.current) {
      videoFileInputRef.current.value = '';
    }
  }, [form]);

  const handleRemoveThumbnailImage = React.useCallback(() => {
    form.setValue('thumbnailFile', undefined);
    if (thumbnailFileInputRef.current) {
      thumbnailFileInputRef.current.value = '';
    }
  }, [form]);

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="videoUrl"
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <Input
                placeholder="Enter video URL or YouTube link"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  form.setValue('videoFile', undefined);
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="h-px bg-border flex-1 w-20"></div>
          <span className="text-sm">or</span>
          <div className="h-px bg-border flex-1 w-20"></div>
        </div>
      </div>

      <div>
        {form.watch('videoFile') ? (
          <div className="flex flex-row gap-3">
            <Button variant="outline" onClick={handleVideoFileUploadClick} className="flex-1">
              <Upload className="w-4 h-4 mr-2" />
              Replace Video
            </Button>
            <Button variant="destructive" onClick={handleRemoveVideo} className="">
              Remove Video
            </Button>
          </div>
        ) : (
          <>
            <Button variant="outline" onClick={handleVideoFileUploadClick} className="flex-1 w-full">
              <Upload className="w-4 h-4 mr-2" />
              Upload Video
            </Button>
          </>
        )}
        <input
          type="file"
          accept="video/*"
          ref={videoFileInputRef}
          className="hidden"
          onChange={handleVideoFile}
        />
      </div>

      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Video Title</FormLabel>
            <FormControl>
              <Input placeholder="Enter video title" {...field} />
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
              <Textarea placeholder="Enter video description" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="thumbnailUrl"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thumbnail URL</FormLabel>
            <FormControl>
              <Input
                placeholder="Enter thumbnail URL"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  form.setValue('thumbnailFile', undefined);
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="h-px bg-border flex-1 w-20"></div>
          <span className="text-sm">or</span>
          <div className="h-px bg-border flex-1 w-20"></div>
        </div>
      </div>

      {form.watch('thumbnailFile') ? (
        <div className="flex flex-row gap-3">
          <Button variant="outline" onClick={handleThumbnailImageUpload} className="flex-1">
            <Upload className="w-4 h-4 mr-2" />
            Replace Image
          </Button>
          <Button variant="destructive" onClick={handleRemoveThumbnailImage} className="">
            Remove Image
          </Button>
        </div>
      ) : (
        <>
          <Button variant="outline" onClick={handleThumbnailImageUpload} className="flex-1 w-full">
            <Upload className="w-4 h-4 mr-2" />
            Upload Image
          </Button>
          <input
            type="file"
            accept="image/*"
            ref={thumbnailFileInputRef}
            className="hidden"
            onChange={handleImageFile}
          />
        </>
      )}

      <FormField
        control={form.control}
        name="autoplay"
        render={({ field }) => (
          <FormItem className="flex items-center justify-between">
            <FormLabel>Autoplay</FormLabel>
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

export default VideoElementFormFields;
