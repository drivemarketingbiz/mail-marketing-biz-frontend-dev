import { z } from 'zod';
import { LeadsPageElement, LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import {
  FAQElementConfigSchema,
  FooterElementConfigSchema,
  FormElementConfigSchema,
  HeaderElementConfigSchema,
  ImageElementConfigSchema,
  LeadsPageFormSchema,
  ReviewsElementConfigSchema,
  VideoElementConfigSchema,
} from './schema';
import { useForm, UseFormReturn } from 'react-hook-form';
import { FilePenLine, X, Plus, Trash2, Star } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { shallowEqual } from '@/lib/utils';

interface Props {
  editingElement: LeadsPageElement;
  form: UseFormReturn<z.infer<typeof LeadsPageFormSchema>>;
  onClose?: () => void;
}

const editingElementFormSchemaMap = {
  [LeadsPageElementTypeEnum.Header]: HeaderElementConfigSchema,
  [LeadsPageElementTypeEnum.Form]: FormElementConfigSchema,
  [LeadsPageElementTypeEnum.Image]: ImageElementConfigSchema,
  [LeadsPageElementTypeEnum.Video]: VideoElementConfigSchema,
  [LeadsPageElementTypeEnum.Reviews]: ReviewsElementConfigSchema,
  [LeadsPageElementTypeEnum.FAQ]: FAQElementConfigSchema,
  [LeadsPageElementTypeEnum.Footer]: FooterElementConfigSchema,
};

const ElementEditor: React.FC<Props> = ({ editingElement, form: parentForm, onClose }) => {
  const preEditElementConfigRef = useRef(editingElement.config); // Save config before edits

  const editingElementSchema = editingElementFormSchemaMap[editingElement.type];

  const editingElementForm = useForm<z.infer<typeof editingElementSchema>>({
    resolver: zodResolver(editingElementSchema),
    defaultValues: editingElement.config,
  });

  // Create a memoized update function to prevent infinite loops
  const updateParentForm = useCallback(
    (config: any) => {
      const elements = parentForm.getValues('elements') || [];
      const updatedElements = elements.map((el) => (el.id === editingElement.id ? { ...el, config } : el));
      parentForm.setValue('elements', updatedElements);
    },
    [editingElement.id, parentForm],
  );

  // Subscribe to form changes but debounce updates
  useEffect(() => {
    const subscription = editingElementForm.watch((values) => {
      // Use requestAnimationFrame to debounce updates
      requestAnimationFrame(() => {
        updateParentForm(values);
      });
    });
    return () => subscription.unsubscribe();
  }, [editingElementForm, updateParentForm]);

  const renderFormFields = () => {
    switch (editingElement.type) {
      case LeadsPageElementTypeEnum.Header:
        return (
          <div className="space-y-4">
            <FormField
              control={editingElementForm.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={editingElementForm.control}
              name="subtitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subtitle</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter subtitle" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={editingElementForm.control}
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
            {editingElementForm.watch('showLogo') && (
              <FormField
                control={editingElementForm.control}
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
          </div>
        );

      case LeadsPageElementTypeEnum.Form:
        return (
          <div className="space-y-4">
            <FormField
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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

      case LeadsPageElementTypeEnum.Image:
        return (
          <div className="space-y-4">
            <FormField
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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
            {editingElementForm.watch('uploadType') === 'stock' && (
              <FormField
                control={editingElementForm.control}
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

      case LeadsPageElementTypeEnum.Video:
        return (
          <div className="space-y-4">
            <FormField
              control={editingElementForm.control}
              name="videoUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Video URL</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter video URL or YouTube link" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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
              control={editingElementForm.control}
              name="thumbnail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Thumbnail URL</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter thumbnail URL" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={editingElementForm.control}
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

      case LeadsPageElementTypeEnum.Reviews:
        const reviews = editingElementForm.watch('reviews') || [];
        return (
          <div className="space-y-4">
            <FormField
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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
                    const currentReviews = editingElementForm.getValues('reviews') || [];
                    editingElementForm.setValue('reviews', [
                      ...currentReviews,
                      { name: '', comment: '', rating: 5, avatar: '' },
                    ]);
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
                        const currentReviews = editingElementForm.getValues('reviews') || [];
                        editingElementForm.setValue(
                          'reviews',
                          currentReviews.filter((_, i) => i !== index),
                        );
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <FormField
                    control={editingElementForm.control}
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
                    control={editingElementForm.control}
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
                    control={editingElementForm.control}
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
                    control={editingElementForm.control}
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
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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

      case LeadsPageElementTypeEnum.FAQ:
        const questions = editingElementForm.watch('questions') || [];
        return (
          <div className="space-y-4">
            <FormField
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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
                    const currentQuestions = editingElementForm.getValues('questions') || [];
                    editingElementForm.setValue('questions', [
                      ...currentQuestions,
                      { question: '', answer: '' },
                    ]);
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
                        const currentQuestions = editingElementForm.getValues('questions') || [];
                        editingElementForm.setValue(
                          'questions',
                          currentQuestions.filter((_, i) => i !== index),
                        );
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <FormField
                    control={editingElementForm.control}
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
                    control={editingElementForm.control}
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
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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

      case LeadsPageElementTypeEnum.Footer:
        const links = editingElementForm.watch('links') || [];
        return (
          <div className="space-y-4">
            <FormField
              control={editingElementForm.control}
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
            {editingElementForm.watch('showLogo') && (
              <FormField
                control={editingElementForm.control}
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
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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
                control={editingElementForm.control}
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
                control={editingElementForm.control}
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
                control={editingElementForm.control}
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
                control={editingElementForm.control}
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
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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
                    const currentLinks = editingElementForm.getValues('links') || [];
                    editingElementForm.setValue('links', [...currentLinks, { label: '', url: '' }]);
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
                        const currentLinks = editingElementForm.getValues('links') || [];
                        editingElementForm.setValue(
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
                      control={editingElementForm.control}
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
                      control={editingElementForm.control}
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
              control={editingElementForm.control}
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
              control={editingElementForm.control}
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

      default:
        return <div>No configuration available for this element type.</div>;
    }
  };

  const handleOnCancel = useCallback(() => {
    const preEditConfig: any = preEditElementConfigRef.current;
    const elements = parentForm.getValues('elements') || [];

    let shouldUpdate = false;

    const updatedElements = elements.map((el) => {
      if (el.id === editingElement.id) {
        if (!shallowEqual(el.config, preEditConfig)) {
          shouldUpdate = true;
          return { ...el, config: preEditConfig };
        }
      }
      return el;
    });

    if (shouldUpdate) {
      parentForm.setValue('elements', updatedElements);
    }

    onClose?.();
  }, [editingElement.id, onClose, parentForm]);

  return (
    <div className="w-[320px] bg-background border-r border-border/30 flex flex-col h-full">
      <div className="px-4 py-4 border-b border-border/30 bg-background">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 border border-primary/20">
            <FilePenLine className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-base text-foreground">Edit {editingElement.type}</h3>
            <p className="text-xs text-muted-foreground">Changes apply automatically</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleOnCancel}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex flex-1">
        <div className="p-4 pb-20">
          <Form {...editingElementForm}>
            <div className="space-y-4">{renderFormFields()}</div>
            <div className="flex flex-row justify-end gap-x-4 mt-8">
              <Button
                variant="outline"
                size="lg"
                onClick={handleOnCancel}
                className="gap-2 font-medium rounded-none"
              >
                <span className="hidden sm:inline ">Cancel</span>
              </Button>
              {/* No explicit save needed — changes are auto-synced via useEffect */}
              <Button
                form="lead-form"
                onClick={onClose}
                size="lg"
                className="gap-2 font-medium px-4 rounded-none"
              >
                Save Changes
              </Button>
            </div>
          </Form>
        </div>
      </ScrollArea>
    </div>
  );
};

export default ElementEditor;
