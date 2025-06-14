import { FormElementConfig } from '@/interfaces/leads-page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Phone, User, MessageSquare } from 'lucide-react';

interface Props {
  config?: FormElementConfig;
  isPreview?: boolean;
}

const FormElement: React.FC<Props> = ({
  config = {
    title: 'Get Your Free Quote Today',
    description: "Fill out the form below and we'll get back to you within 24 hours",
    useDefaultForm: true,
  },
  isPreview = false,
}) => {
  return (
    <div className="py-16 px-6 bg-background">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{config.title}</h2>
          {config.description && (
            <p className="text-lg text-muted-foreground leading-relaxed">{config.description}</p>
          )}
        </div>

        <div className="bg-card rounded-2xl shadow-sm border p-8">
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  Full Name
                </label>
                <Input placeholder="Enter your full name" className="h-12" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  Email Address
                </label>
                <Input type="email" placeholder="Enter your email" className="h-12" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                Phone Number
              </label>
              <Input type="tel" placeholder="(555) 123-4567" className="h-12" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-muted-foreground" />
                Message (Optional)
              </label>
              <Textarea
                placeholder="Tell us about your project or requirements"
                className="min-h-[100px] resize-none"
              />
            </div>

            <Button type="submit" className="w-full h-12 text-lg font-semibold">
              Get My Free Quote
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              By submitting this form, you agree to our{' '}
              <a href="#" className="text-primary hover:underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="text-primary hover:underline">
                Privacy Policy
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FormElement;
