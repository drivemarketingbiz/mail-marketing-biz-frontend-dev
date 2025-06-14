import { HeaderElementConfig } from '@/interfaces/leads-page';
import { Building2 } from 'lucide-react';

interface Props {
  config?: HeaderElementConfig;
  isPreview?: boolean;
}

const HeaderElement: React.FC<Props> = ({
  config = {
    title: 'Transform Your Business Today',
    subtitle: 'Join thousands of businesses that have already seen incredible results',
    showLogo: true,
  },
  isPreview = false,
}) => {
  return (
    <div className="relative py-16 px-6 text-center bg-card border-b">
      <div className="max-w-4xl mx-auto">
        {config.showLogo && (
          <div className="flex justify-center mb-8">
            {config.logoSrc ? (
              <img src={config.logoSrc} alt="Logo" className="h-12 w-auto" />
            ) : (
              <div className="flex items-center gap-2 text-foreground">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Building2 className="w-8 h-8 text-primary" />
                </div>
                <span className="text-xl font-bold">Your Logo</span>
              </div>
            )}
          </div>
        )}

        <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6 text-foreground">
          {config.title}
        </h1>

        {config.subtitle && (
          <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
            {config.subtitle}
          </p>
        )}
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
    </div>
  );
};

export default HeaderElement;
