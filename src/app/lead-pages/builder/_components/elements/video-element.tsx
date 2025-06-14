import { VideoElementConfig } from '@/interfaces/leads-page';
import { Play, Upload, Video as VideoIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface Props {
  config?: VideoElementConfig;
  isPreview?: boolean;
}

const VideoElement: React.FC<Props> = ({
  config = {
    title: 'See How We Help Businesses Like Yours',
    description: 'Watch this 3-minute video to learn how our solution can transform your business',
    autoplay: false,
  },
  isPreview = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handleUploadVideo = () => {
    console.log('Upload video');
  };

  return (
    <div className="py-16 px-6 bg-card border-y">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">{config.title}</h2>
          {config.description && (
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{config.description}</p>
          )}
        </div>

        <div className="relative">
          {config.videoUrl ? (
            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg border">
              {!isPlaying ? (
                <div className="relative w-full h-full">
                  {config.thumbnail ? (
                    <img
                      src={config.thumbnail}
                      alt="Video thumbnail"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <VideoIcon className="w-24 h-24 text-muted-foreground" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-background/30 flex items-center justify-center">
                    <button onClick={handlePlay} className="group relative">
                      <div className="absolute inset-0 bg-primary/20 rounded-full blur-md group-hover:blur-lg transition-all duration-300" />
                      <div className="relative bg-primary/90 hover:bg-primary rounded-full p-6 transition-all duration-300 transform group-hover:scale-110">
                        <Play className="w-8 h-8 text-primary-foreground ml-1" fill="currentColor" />
                      </div>
                    </button>
                  </div>
                </div>
              ) : (
                <iframe
                  src={config.videoUrl}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          ) : (
            <div className="aspect-video rounded-2xl border-2 border-dashed border-border flex items-center justify-center bg-muted/20">
              <div className="text-center">
                <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto mb-6">
                  <VideoIcon className="w-12 h-12 text-primary" />
                </div>

                <h3 className="text-xl font-semibold mb-3 text-foreground">Add Your Video</h3>

                <p className="text-muted-foreground mb-8 max-w-md">
                  Upload a video file or paste a YouTube/Vimeo URL to showcase your business
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="outline" onClick={handleUploadVideo}>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Video
                  </Button>

                  <Button variant="outline">
                    <VideoIcon className="w-4 h-4 mr-2" />
                    Add YouTube URL
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {config.videoUrl && (
          <div className="text-center mt-8">
            <div className="inline-flex items-center gap-2 text-muted-foreground text-sm">
              <div className="w-2 h-2 bg-destructive rounded-full animate-pulse" />
              <span>Now playing</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoElement;
