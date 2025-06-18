import { FormElementConfig } from '@/interfaces/leads-page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Phone, User, MessageSquare, CircleCheckIcon } from 'lucide-react';
import defaultConfigMap from './default-config-map';
import { useLeadPagePreview } from '../context/lead-page-preview-context';

interface Props {
  config: FormElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const FormElement: React.FC<Props> = ({
  config = defaultConfigMap['Form'],
  isPreview = false,
  selectedDevice = 'desktop',
}) => {
  const getResponsiveStyles = () => {
    switch (selectedDevice) {
      case 'mobile':
        return {
          container: 'py-8 px-3',
          maxWidth: 'max-w-full',
          titleContainer: 'mb-6',
          title: 'text-xl font-bold mb-3',
          description: 'text-sm leading-relaxed',
          form: 'p-4 space-y-4',
          grid: 'grid-cols-1 gap-4',
          input: 'h-10 text-sm',
          button: 'h-10 text-base font-semibold',
          textarea: 'min-h-[80px]',
          compliance: 'text-xs',
        };
      case 'tablet':
        return {
          container: 'py-12 px-4',
          maxWidth: 'max-w-xl',
          titleContainer: 'mb-8',
          title: 'text-2xl font-bold mb-4',
          description: 'text-base leading-relaxed',
          form: 'p-6 space-y-5',
          grid: 'grid-cols-1 gap-5',
          input: 'h-11 text-sm',
          button: 'h-11 text-base font-semibold',
          textarea: 'min-h-[90px]',
          compliance: 'text-xs',
        };
      case 'desktop':
      default:
        return {
          container: 'py-16 px-6',
          maxWidth: 'max-w-2xl',
          titleContainer: 'mb-12',
          title: 'text-3xl md:text-4xl font-bold mb-4',
          description: 'text-lg leading-relaxed',
          form: 'p-8 space-y-6',
          grid: 'grid-cols-1 md:grid-cols-2 gap-6',
          input: 'h-12',
          button: 'h-12 text-lg font-semibold',
          textarea: 'min-h-[100px]',
          compliance: 'text-xs',
        };
    }
  };

  const styles = getResponsiveStyles();
  const { showThankYouContent, setShowThankYouContent } = useLeadPagePreview();

  return (
    <div className={`${styles.container} bg-background`}>
      {showThankYouContent ? (
        <div className="flex min-h-[75dvh] flex-col items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-md text-center">
            <CircleCheckIcon className="mx-auto h-12 w-12 text-primary" />
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {config.thankyouContent.title}
            </h1>
            <p className="mt-4 text-muted-foreground">{config.thankyouContent.description}</p>
            <div className="mt-6 flex justify-center">
              <Button onClick={() => setShowThankYouContent(false)}>
                {config.thankyouContent.buttonText}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className={`${styles.maxWidth} mx-auto`}>
          <div className={`text-center ${styles.titleContainer}`}>
            <h2 className={`${styles.title} text-foreground`}>{config.title}</h2>
            {config.description && (
              <p className={`${styles.description} text-muted-foreground`}>{config.description}</p>
            )}
          </div>

          <div className={`bg-card rounded-2xl shadow-sm border ${styles.form}`}>
            <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
              <div className={`grid ${styles.grid}`}>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    Full Name
                  </label>
                  <Input placeholder="Enter your full name" className={styles.input} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    Email Address
                  </label>
                  <Input type="email" placeholder="Enter your email" className={styles.input} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  Phone Number
                </label>
                <Input type="tel" placeholder="(555) 123-4567" className={styles.input} />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-muted-foreground" />
                  Message (Optional)
                </label>
                <Textarea
                  placeholder="Tell us about your project or requirements"
                  className={`${styles.textarea} resize-none`}
                />
              </div>

              <Button type="submit" className={`w-full ${styles.button}`}>
                Get My Free Quote
              </Button>

              <p className={`${styles.compliance} text-muted-foreground text-center`}>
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
      )}
    </div>
  );
};

export default FormElement;
