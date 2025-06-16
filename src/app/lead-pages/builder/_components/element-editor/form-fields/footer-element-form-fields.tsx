import React from 'react';
import { z } from 'zod';
import { UseFormReturn } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';

import { FooterElementConfigSchema } from '../../../schema';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

type Props = {
  form: UseFormReturn<z.infer<typeof FooterElementConfigSchema>>;
};

const FooterElementFormFields: React.FC<Props> = ({ form }) => {
  const links = form.watch('links') || [];

  return (
    <div className="space-y-4">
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
        <FormField
          control={form.control}
          name="logoSrc"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Logo URL</FormLabel>
              <FormControl>
                <Input placeholder="Enter logo URL" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
      <FormField
        control={form.control}
        name="companyName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Company Name</FormLabel>
            <FormControl>
              <Input placeholder="Enter company name" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="companyDescriptionText"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Company Description Text</FormLabel>
            <FormControl>
              <Input placeholder="Enter company description text" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="p-3 border rounded-lg space-y-3">
        <FormLabel>Contact Info</FormLabel>
        <FormField
          control={form.control}
          name="email.label"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Label</FormLabel>
              <FormControl>
                <Input placeholder="Enter email label" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email.emailAddress"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input placeholder="Enter email address" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone.label"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Label</FormLabel>
              <FormControl>
                <Input placeholder="Enter phone label" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone.phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="Enter phone number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <FormField
        control={form.control}
        name="showTerms"
        render={({ field }) => (
          <FormItem className="flex items-center justify-between">
            <FormLabel>Show Terms of Service</FormLabel>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="showCookiePolicy"
        render={({ field }) => (
          <FormItem className="flex items-center justify-between">
            <FormLabel>Show Cookie Policy</FormLabel>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="showPrivacy"
        render={({ field }) => (
          <FormItem className="flex items-center justify-between">
            <FormLabel>Show Privacy Policy</FormLabel>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <FormLabel>Quick Links</FormLabel>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              const currentLinks = form.getValues('links') || [];
              form.setValue('links', [...currentLinks, { label: '', url: '' }]);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Link
          </Button>
        </div>
        {links.map((_, index) => (
          <div key={index} className="p-3 border rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Link {index + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  const currentLinks = form.getValues('links') || [];
                  form.setValue(
                    'links',
                    currentLinks.filter((_, i) => i !== index),
                  );
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <FormField
                control={form.control}
                name={`links.${index}.label`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Label</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter label" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`links.${index}.url`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter URL" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        ))}
      </div>
      <FormField
        control={form.control}
        name="copyrightText"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Copyright Text</FormLabel>
            <FormControl>
              <Input placeholder="Enter copyright text" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="securityDisclaimerText"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Security Disclaimer Text</FormLabel>
            <FormControl>
              <Input placeholder="Enter security disclaimer text" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default FooterElementFormFields;
