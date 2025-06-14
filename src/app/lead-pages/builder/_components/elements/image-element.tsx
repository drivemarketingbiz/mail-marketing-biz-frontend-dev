import { ImageElementConfig } from '@/interfaces/leads-page';
import { Upload, Wand2, Camera, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  config?: ImageElementConfig;
  isPreview?: boolean;
}

const ImageElement: React.FC<Props> = ({
  config = {
    alt: 'Professional business image',
    uploadType: 'stock',
    stockKeywords: 'business, professional, modern',
  },
  isPreview = false,
}) => {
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
    <div className="py-12 px-6">
      <div className="max-w-4xl mx-auto">
        {config.src ? (
          <div className="relative group">
            <img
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
          <div className="border-2 border-dashed border-border rounded-2xl p-12 text-center bg-muted/20 hover:bg-muted/30 transition-colors">
            <div className="max-w-md mx-auto">
              <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto mb-6">
                <ImageIcon className="w-8 h-8 text-primary" />
              </div>

              <h3 className="text-xl font-semibold text-foreground mb-3">Add Your Image</h3>

              <p className="text-muted-foreground mb-8">
                Upload your own image, generate with AI, or choose from stock photos
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  className="flex-col h-auto py-4 px-6 border-2 hover:border-primary hover:bg-primary/5"
                  onClick={handleUpload}
                >
                  <Upload className="w-6 h-6 mb-2 text-primary" />
                  <span className="font-medium">Upload</span>
                  <span className="text-xs text-muted-foreground">From device</span>
                </Button>

                <Button
                  variant="outline"
                  className="flex-col h-auto py-4 px-6 border-2 hover:border-primary hover:bg-primary/5"
                  onClick={handleGenerate}
                >
                  <Wand2 className="w-6 h-6 mb-2 text-primary" />
                  <span className="font-medium">Generate</span>
                  <span className="text-xs text-muted-foreground">With AI</span>
                </Button>

                <Button
                  variant="outline"
                  className="flex-col h-auto py-4 px-6 border-2 hover:border-primary hover:bg-primary/5"
                  onClick={handleStockSearch}
                >
                  <Camera className="w-6 h-6 mb-2 text-primary" />
                  <span className="font-medium">Stock</span>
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
