import { ImageElementConfig } from '@/interfaces/leads-page';
import { Image as ImageIcon } from 'lucide-react';

interface Props {
  config: ImageElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const ImageElement: React.FC<Props> = ({ config, isPreview = false, selectedDevice = 'desktop' }) => {
  const imageSrc = config.imageFile ?? config.imageURL;

  const getResponsiveStyles = () => {
    switch (selectedDevice) {
      case 'mobile':
        return {
          container: 'py-6 px-3',
          maxWidth: 'max-w-full',
          placeholderPadding: 'p-6',
          iconSize: 'w-6 h-6',
          title: 'text-lg font-semibold mb-2',
          description: 'text-sm mb-4',
        };
      case 'tablet':
        return {
          container: 'py-8 px-4',
          maxWidth: 'max-w-2xl',
          placeholderPadding: 'p-8',
          iconSize: 'w-7 h-7',
          title: 'text-xl font-semibold mb-3',
          description: 'text-sm mb-4',
        };
      case 'desktop':
      default:
        return {
          container: 'py-12 px-6',
          maxWidth: 'max-w-4xl',
          placeholderPadding: 'p-12',
          iconSize: 'w-8 h-8',
          title: 'text-xl font-semibold mb-3',
          description: 'text-base mb-4',
        };
    }
  };

  const styles = getResponsiveStyles();

  return (
    <div className={styles.container}>
      <div className={`${styles.maxWidth} mx-auto`}>
        {imageSrc ? (
          <div className="relative group">
            <img
              src={imageSrc}
              alt={config.alt || 'Image'}
              className="min-w-full h-auto rounded-2xl shadow-sm"
              style={{
                width: config.width ? `${config.width}px` : 'auto',
                height: config.height ? `${config.height}px` : 'auto',
              }}
            />
          </div>
        ) : (
          <div
            className={`border-2 border-dashed border-border rounded-2xl ${styles.placeholderPadding} text-center bg-muted/20`}
          >
            <div className={selectedDevice === 'mobile' ? 'max-w-xs mx-auto' : 'max-w-md mx-auto'}>
              <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto mb-6">
                <ImageIcon className={`${styles.iconSize} text-primary`} />
              </div>

              <h3 className={`${styles.title} text-foreground`}>Add Your Image</h3>

              <p className={`${styles.description} text-muted-foreground`}>
                Upload an image using the editor panel
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageElement;
