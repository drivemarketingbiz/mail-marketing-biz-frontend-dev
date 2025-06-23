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
    <div className={styles.container} style={{ backgroundColor: 'var(--background-color, #ffffff)' }}>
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
            className={`border-2 border-dashed rounded-2xl ${styles.placeholderPadding} text-center`}
            style={{
              borderColor: 'var(--primary-color, #3b82f6)40',
              backgroundColor: 'var(--primary-color, #3b82f6)10',
            }}
          >
            <div className={selectedDevice === 'mobile' ? 'max-w-xs mx-auto' : 'max-w-md mx-auto'}>
              <div
                className="p-4 rounded-full w-fit mx-auto mb-6"
                style={{ backgroundColor: 'var(--primary-color, #3b82f6)20' }}
              >
                <ImageIcon className={styles.iconSize} style={{ color: 'var(--primary-color, #3b82f6)' }} />
              </div>

              <h3 className={`${styles.title}`} style={{ color: 'var(--text-color, #1f2937)' }}>
                Add Your Image
              </h3>

              <p
                className={`${styles.description} opacity-70`}
                style={{ color: 'var(--text-color, #1f2937)' }}
              >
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
