import { ImageElementConfig } from '@/interfaces/leads-page';
import { Upload, Wand2, Camera, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

interface Props {
  config?: ImageElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const ImageElement: React.FC<Props> = ({
  config = {
    alt: 'Professional business image',
    uploadType: 'stock',
    stockKeywords: 'business, professional, modern',
  },
  isPreview = false,
  selectedDevice = 'desktop',
}) => {
  const getResponsiveStyles = () => {
    switch (selectedDevice) {
      case 'mobile':
        return {
          container: 'py-6 px-3',
          maxWidth: 'max-w-full',
          placeholderPadding: 'p-6',
          iconSize: 'w-6 h-6',
          title: 'text-lg font-semibold mb-2',
          description: 'text-sm mb-6',
          buttonGrid: 'grid-cols-1 gap-3',
          buttonSize: 'py-3 px-4',
          buttonText: 'text-sm',
        };
      case 'tablet':
        return {
          container: 'py-8 px-4',
          maxWidth: 'max-w-2xl',
          placeholderPadding: 'p-8',
          iconSize: 'w-7 h-7',
          title: 'text-xl font-semibold mb-3',
          description: 'text-sm mb-6',
          buttonGrid: 'grid-cols-1 sm:grid-cols-3 gap-3',
          buttonSize: 'py-3 px-5',
          buttonText: 'text-sm',
        };
      case 'desktop':
      default:
        return {
          container: 'py-12 px-6',
          maxWidth: 'max-w-4xl',
          placeholderPadding: 'p-12',
          iconSize: 'w-8 h-8',
          title: 'text-xl font-semibold mb-3',
          description: 'text-base mb-8',
          buttonGrid: 'grid-cols-1 sm:grid-cols-3 gap-4',
          buttonSize: 'py-4 px-6',
          buttonText: 'text-base',
        };
    }
  };

  const styles = getResponsiveStyles();

  const handleUpload = () => {
    console.log('Upload image');
  };

  const handleGenerate = () => {
    console.log('Generate image with AI');
  };

  const handleStockSearch = () => {
    console.log('Search stock photos');
  };

  return (
    <div className={styles.container}>
      <div className={`${styles.maxWidth} mx-auto`}>
        {config.src ? (
          <div className="relative group">
            <Image
              src={config.src}
              alt={config.alt || 'Image'}
              className="w-full h-auto rounded-2xl shadow-sm"
              style={{
                width: config.width ? `${config.width}px` : 'auto',
                height: config.height ? `${config.height}px` : 'auto',
              }}
            />
            {isPreview && (
              <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={handleUpload}>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                  <Button size="sm" variant="secondary" onClick={handleGenerate}>
                    <Wand2 className="w-4 h-4 mr-2" />
                    Generate
                  </Button>
                  <Button size="sm" variant="secondary" onClick={handleStockSearch}>
                    <Camera className="w-4 h-4 mr-2" />
                    Stock
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            className={`border-2 border-dashed border-border rounded-2xl ${styles.placeholderPadding} text-center bg-muted/20 hover:bg-muted/30 transition-colors`}
          >
            <div className={selectedDevice === 'mobile' ? 'max-w-xs mx-auto' : 'max-w-md mx-auto'}>
              <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto mb-6">
                <ImageIcon className={`${styles.iconSize} text-primary`} />
              </div>

              <h3 className={`${styles.title} text-foreground`}>Add Your Image</h3>

              <p className={`${styles.description} text-muted-foreground`}>
                Upload your own image, generate with AI, or choose from stock photos
              </p>

              <div className={`grid ${styles.buttonGrid}`}>
                <Button
                  variant="outline"
                  className={`flex-col h-auto ${styles.buttonSize} border-2 hover:border-primary hover:bg-primary/5`}
                  onClick={handleUpload}
                >
                  <Upload className="w-6 h-6 mb-2 text-primary" />
                  <span className={`font-medium ${styles.buttonText}`}>Upload</span>
                  <span className="text-xs text-muted-foreground">From device</span>
                </Button>

                <Button
                  variant="outline"
                  className={`flex-col h-auto ${styles.buttonSize} border-2 hover:border-primary hover:bg-primary/5`}
                  onClick={handleGenerate}
                >
                  <Wand2 className="w-6 h-6 mb-2 text-primary" />
                  <span className={`font-medium ${styles.buttonText}`}>Generate</span>
                  <span className="text-xs text-muted-foreground">With AI</span>
                </Button>

                <Button
                  variant="outline"
                  className={`flex-col h-auto ${styles.buttonSize} border-2 hover:border-primary hover:bg-primary/5`}
                  onClick={handleStockSearch}
                >
                  <Camera className="w-6 h-6 mb-2 text-primary" />
                  <span className={`font-medium ${styles.buttonText}`}>Stock</span>
                  <span className="text-xs text-muted-foreground">Free photos</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageElement;
