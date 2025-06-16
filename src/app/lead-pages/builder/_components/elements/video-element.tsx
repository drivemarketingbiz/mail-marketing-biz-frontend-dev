import { VideoElementConfig } from '@/interfaces/leads-page';
import { Play, Upload, Video as VideoIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCallback, useMemo, useState } from 'react';

interface Props {
  config: VideoElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const VideoElement: React.FC<Props> = ({ config, isPreview = false, selectedDevice = 'desktop' }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  /**
   * Converts a video URL to an embeddable iframe URL.
   * Currently supports only YouTube. Falls back to the original URL for others.
   * Each platform has different iframe rules, so this logic handles YouTube for now
   */
  const convertedVideoUrlForIframe = useMemo(() => {
    const videoUrl = config.videoUrl;
    if (!videoUrl) return null;

    const youtubeMatch = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/);
    if (youtubeMatch) {
      const videoId = youtubeMatch[1];
      return `https://www.youtube.com/embed/${videoId}`;
    }

    return videoUrl;
  }, [config.videoUrl]);

  const iframeAutoplayQuery = config.autoplay ? '?autoplay=1&mute=1' : '';

  const getResponsiveStyles = () => {
    switch (selectedDevice) {
      case 'mobile':
        return {
          container: 'py-8 px-3',
          maxWidth: 'max-w-full',
          titleContainer: 'mb-6',
          title: 'text-xl font-bold mb-3',
          description: 'text-sm max-w-sm mx-auto',
          playButton: 'p-4 group-hover:scale-105',
          playIcon: 'w-6 h-6 ml-0.5',
          placeholder: 'p-6',
          placeholderIcon: 'w-8 h-8',
          placeholderTitle: 'text-lg font-semibold mb-2',
          placeholderDescription: 'text-sm mb-6 max-w-xs',
          buttons: 'flex-col gap-3',
          nowPlaying: 'mt-6',
          nowPlayingText: 'text-xs',
        };
      case 'tablet':
        return {
          container: 'py-12 px-4',
          maxWidth: 'max-w-4xl',
          titleContainer: 'mb-8',
          title: 'text-2xl font-bold mb-3',
          description: 'text-base max-w-2xl mx-auto',
          playButton: 'p-5 group-hover:scale-105',
          playIcon: 'w-7 h-7 ml-0.5',
          placeholder: 'p-8',
          placeholderIcon: 'w-10 h-10',
          placeholderTitle: 'text-xl font-semibold mb-3',
          placeholderDescription: 'text-sm mb-6 max-w-md',
          buttons: 'flex-row gap-4',
          nowPlaying: 'mt-6',
          nowPlayingText: 'text-sm',
        };
      case 'desktop':
      default:
        return {
          container: 'py-16 px-6',
          maxWidth: 'max-w-5xl',
          titleContainer: 'mb-12',
          title: 'text-3xl md:text-4xl font-bold mb-4',
          description: 'text-xl max-w-3xl mx-auto',
          playButton: 'p-6 group-hover:scale-110',
          playIcon: 'w-8 h-8 ml-1',
          placeholder: 'p-12',
          placeholderIcon: 'w-12 h-12',
          placeholderTitle: 'text-xl font-semibold mb-3',
          placeholderDescription: 'text-base mb-8 max-w-md',
          buttons: 'flex-col sm:flex-row gap-4',
          nowPlaying: 'mt-8',
          nowPlayingText: 'text-sm',
        };
    }
  };

  const styles = getResponsiveStyles();

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handleUploadVideo = () => {
    console.log('Upload video');
  };

  return (
    <div className={`${styles.container} bg-card border-y`}>
      <div className={`${styles.maxWidth} mx-auto`}>
        <div className={`text-center ${styles.titleContainer}`}>
          <h2 className={`${styles.title} text-foreground`}>{config.title}</h2>
          {config.description && (
            <p className={`${styles.description} text-muted-foreground`}>{config.description}</p>
          )}
        </div>

        <div className="relative">
          {convertedVideoUrlForIframe ? (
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
                      <div
                        className={`relative bg-primary/90 hover:bg-primary rounded-full ${styles.playButton} transition-all duration-300 transform`}
                      >
                        <Play className={`${styles.playIcon} text-primary-foreground`} fill="currentColor" />
                      </div>
                    </button>
                  </div>
                </div>
              ) : (
                <iframe
                  src={`${convertedVideoUrlForIframe}${iframeAutoplayQuery}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          ) : (
            <div
              className={`aspect-video rounded-2xl border-2 border-dashed border-border flex items-center justify-center bg-muted/20`}
            >
              <div className="text-center">
                <div className={`p-4 bg-primary/10 rounded-full w-fit mx-auto mb-6`}>
                  <VideoIcon className={`${styles.placeholderIcon} text-primary`} />
                </div>

                <h3 className={`${styles.placeholderTitle} text-foreground`}>Add Your Video</h3>

                <p className={`${styles.placeholderDescription} text-muted-foreground`}>
                  Upload a video file or paste a YouTube/Vimeo URL to showcase your business
                </p>

                <div className={`flex justify-center ${styles.buttons}`}>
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
          <div className={`text-center ${styles.nowPlaying}`}>
            <div className={`inline-flex items-center gap-2 text-muted-foreground ${styles.nowPlayingText}`}>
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
