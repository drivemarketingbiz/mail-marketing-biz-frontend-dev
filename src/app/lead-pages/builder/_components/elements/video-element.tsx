import { VideoPlayer, VideoPlayerHandle } from '@/components/VideoPlayer';
import { VideoElementConfig } from '@/interfaces/leads-page';
import { Play, Video as VideoIcon } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface Props {
  config: VideoElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const getResponsiveStyles = (selectedDevice: 'desktop' | 'tablet' | 'mobile') => {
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
        placeholderDescription: 'text-sm mb-4',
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
        placeholderDescription: 'text-sm mb-4',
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
        placeholderDescription: 'text-base mb-4',
        nowPlaying: 'mt-8',
        nowPlayingText: 'text-sm',
      };
  }
};

const VideoElement: React.FC<Props> = ({ config, isPreview = false, selectedDevice = 'desktop' }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<VideoPlayerHandle>(null);
  const styles = getResponsiveStyles(selectedDevice);

  /**
   * Converts a video URL to an embeddable iframe URL.
   * Currently supports only YouTube. Falls back to the original URL for others.
   * Each platform has different iframe rules, so this logic handles YouTube for now
   */
  const convertVideoUrlForIframe = useCallback((videoUrl: string): string => {
    const youtubeMatch = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/);
    if (youtubeMatch) {
      const videoId = youtubeMatch[1];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return videoUrl;
  }, []);

  /* 
    We use a timeout because the <video> element is rendered after `isPlaying` becomes true.
    Without waiting, calling `.play()` immediately might fail since the element may not exist yet.
   */
  const onPlay = useCallback(() => {
    setIsPlaying(true);

    const timeoutId = setTimeout(() => {
      videoRef.current?.play();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, []);

  const renderPlaceholder = () => {
    return (
      <div
        className={`aspect-video rounded-2xl border-2 border-dashed flex items-center justify-center`}
        style={{
          borderColor: 'var(--primary-color, #3b82f6)40',
          backgroundColor: 'var(--primary-color, #3b82f6)10',
        }}
      >
        <div className="text-center">
          <div
            className={`p-4 rounded-full w-fit mx-auto mb-6`}
            style={{ backgroundColor: 'var(--primary-color, #3b82f6)20' }}
          >
            <VideoIcon
              className={styles.placeholderIcon}
              style={{ color: 'var(--primary-color, #3b82f6)' }}
            />
          </div>

          <h3 className={styles.placeholderTitle} style={{ color: 'var(--text-color, #1f2937)' }}>
            Add Your Video
          </h3>

          <p
            className={`${styles.placeholderDescription} opacity-70`}
            style={{ color: 'var(--text-color, #1f2937)' }}
          >
            Upload a video or add a URL using the editor panel
          </p>
        </div>
      </div>
    );
  };

  const renderThumbnail = () => {
    const thumbnailImageSrc = config.thumbnailFile ?? config.thumbnailUrl;
    if (thumbnailImageSrc) {
      return <img src={thumbnailImageSrc} alt="Video thumbnail" className="w-full h-full object-cover" />;
    }

    return (
      <div className="w-full h-full bg-muted flex items-center justify-center">
        <VideoIcon className="w-24 h-24 text-muted-foreground" />
      </div>
    );
  };

  const renderThumbnailOverlay = () => (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ backgroundColor: 'var(--background-color, #ffffff)30' }}
    >
      <button onClick={onPlay} className="group relative">
        <div
          className="absolute inset-0 rounded-full blur-md group-hover:blur-lg transition-all duration-300"
          style={{ backgroundColor: 'var(--primary-color, #3b82f6)20' }}
        />
        <div
          className={`relative rounded-full ${styles.playButton} transition-all duration-300 transform`}
          style={{
            backgroundColor: 'var(--primary-color, #3b82f6)90',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--primary-color, #3b82f6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--primary-color, #3b82f6)90';
          }}
        >
          <Play className={`${styles.playIcon} text-white`} fill="currentColor" />
        </div>
      </button>
    </div>
  );

  const renderVideoPlayer = () => {
    const videoSrc = config.videoFile ?? config.videoUrl;

    if (!videoSrc) {
      return renderPlaceholder();
    }

    if (!isPlaying) {
      return (
        <div className="relative w-full h-full">
          {renderThumbnail()}
          {renderThumbnailOverlay()}
        </div>
      );
    }

    if (config.videoUrl) {
      return (
        <iframe
          src={`${convertVideoUrlForIframe(config.videoUrl)}?autoplay=1`}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }

    if (config.videoFile) {
      return (
        <VideoPlayer
          src={config.videoFile}
          onPlayChange={setIsPlaying}
          ref={videoRef}
          className="h-full w-full"
        />
      );
    }
  };

  useEffect(() => {
    if (config.autoplay) onPlay();
  }, [config.autoplay]);

  return (
    <div
      className={`${styles.container} border-y`}
      style={{ backgroundColor: 'var(--background-color, #ffffff)' }}
    >
      <div className={`${styles.maxWidth} mx-auto`}>
        <div className={`text-center ${styles.titleContainer}`}>
          <h2 className={styles.title} style={{ color: 'var(--primary-color, #3b82f6)' }}>
            {config.title}
          </h2>
          {config.description && (
            <p className={`${styles.description} opacity-80`} style={{ color: 'var(--text-color, #1f2937)' }}>
              {config.description}
            </p>
          )}
        </div>
        <div
          className="relative aspect-video rounded-2xl overflow-hidden shadow-lg border"
          style={{ borderColor: 'var(--primary-color, #3b82f6)20' }}
        >
          {renderVideoPlayer()}
        </div>
      </div>
    </div>
  );
};

export default VideoElement;
