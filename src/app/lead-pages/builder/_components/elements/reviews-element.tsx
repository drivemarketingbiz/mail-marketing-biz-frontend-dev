import { ReviewsElementConfig } from '@/interfaces/leads-page';
import { Star, Quote } from 'lucide-react';

interface Props {
  config: ReviewsElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const ReviewsElement: React.FC<Props> = ({ config, isPreview = false, selectedDevice = 'desktop' }) => {
  const getResponsiveStyles = () => {
    switch (selectedDevice) {
      case 'mobile':
        return {
          container: 'py-8 px-3',
          maxWidth: 'max-w-full',
          titleContainer: 'mb-6',
          title: 'text-xl font-bold mb-3',
          description: 'text-sm',
          grid: 'grid gap-4 md:grid-cols-1',
          card: 'p-4 rounded-xl',
          quoteTop: '-top-2 left-4',
          quoteIcon: 'w-3 h-3',
          quotePadding: 'p-1.5',
          rating: 'mb-3',
          comment: 'text-sm leading-relaxed mb-4',
          avatar: 'w-8 h-8',
          name: 'text-sm font-semibold',
          verified: 'text-xs',
          badge: 'px-3 py-1.5',
          badgeText: 'text-sm',
        };
      case 'tablet':
        return {
          container: 'py-12 px-4',
          maxWidth: 'max-w-4xl',
          titleContainer: 'mb-8',
          title: 'text-2xl font-bold mb-3',
          description: 'text-base',
          grid: 'grid gap-6 md:grid-cols-2',
          card: 'p-6 rounded-xl',
          quoteTop: '-top-2.5 left-6',
          quoteIcon: 'w-4 h-4',
          quotePadding: 'p-2',
          rating: 'mb-4',
          comment: 'text-sm leading-relaxed mb-5',
          avatar: 'w-10 h-10',
          name: 'text-sm font-semibold',
          verified: 'text-xs',
          badge: 'px-3 py-1.5',
          badgeText: 'text-sm',
        };
      case 'desktop':
      default:
        return {
          container: 'py-16 px-6',
          maxWidth: 'max-w-6xl',
          titleContainer: 'mb-12',
          title: 'text-3xl md:text-4xl font-bold mb-4',
          description: 'text-lg',
          grid:
            config.displayStyle === 'grid'
              ? 'grid gap-8 md:grid-cols-2 lg:grid-cols-3'
              : 'grid gap-8 md:grid-cols-1 max-w-4xl mx-auto',
          card: 'p-8 rounded-2xl',
          quoteTop: '-top-3 left-8',
          quoteIcon: 'w-4 h-4',
          quotePadding: 'p-2',
          rating: 'mb-6',
          comment: 'text-base leading-relaxed mb-6',
          avatar: 'w-12 h-12',
          name: 'font-semibold',
          verified: 'text-sm',
          badge: 'px-4 py-2',
          badgeText: 'font-semibold',
        };
    }
  };

  const styles = getResponsiveStyles();

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < rating ? 'fill-current' : ''}`}
            style={{
              color: i < rating ? '#fbbf24' : 'var(--text-color, #1f2937)',
              opacity: i < rating ? 1 : 0.3,
            }}
          />
        ))}
      </div>
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className={styles.container} style={{ backgroundColor: 'var(--background-color, #ffffff)' }}>
      <div className={`${styles.maxWidth} mx-auto`}>
        <div className={`text-center ${styles.titleContainer}`}>
          <h2 className={styles.title} style={{ color: 'var(--primary-color, #3b82f6)' }}>
            {config.title}
          </h2>
          <p className={`${styles.description} opacity-80`} style={{ color: 'var(--text-color, #1f2937)' }}>
            {config.subtitle}
          </p>
        </div>

        <div className={styles.grid}>
          {config.reviews?.map((review, index) => (
            <div
              key={index}
              className={`${styles.card} relative hover:shadow-sm transition-shadow duration-300 border`}
              style={{
                backgroundColor: 'var(--background-color, #ffffff)',
                borderColor: 'var(--primary-color, #3b82f6)20',
              }}
            >
              <div className={`absolute ${styles.quoteTop}`}>
                <div
                  className={`${styles.quotePadding} rounded-full`}
                  style={{
                    backgroundColor: 'var(--primary-color, #3b82f6)',
                    color: '#ffffff',
                  }}
                >
                  <Quote className={styles.quoteIcon} />
                </div>
              </div>

              <div className={styles.rating}>{renderStars(review.rating)}</div>

              <blockquote className={`${styles.comment}`} style={{ color: 'var(--text-color, #1f2937)' }}>
                "{review.comment}"
              </blockquote>

              <div className="flex items-center gap-4">
                {config.showAvatars && (
                  <div className="flex-shrink-0">
                    {review.avatar ? (
                      <img
                        src={review.avatar}
                        alt={review.name}
                        className={`${styles.avatar} rounded-full object-cover`}
                      />
                    ) : (
                      <div
                        className={`${styles.avatar} rounded-full flex items-center justify-center font-semibold`}
                        style={{
                          backgroundColor: 'var(--primary-color, #3b82f6)',
                          color: '#ffffff',
                        }}
                      >
                        {getInitials(review.name)}
                      </div>
                    )}
                  </div>
                )}
                <div>
                  <div className={styles.name} style={{ color: 'var(--text-color, #1f2937)' }}>
                    {review.name}
                  </div>
                  <div
                    className={`${styles.verified} opacity-70`}
                    style={{ color: 'var(--text-color, #1f2937)' }}
                  >
                    Verified Customer
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <div
            className={`inline-flex items-center gap-2 ${styles.badge} rounded-full border`}
            style={{
              backgroundColor: 'var(--secondary-color, #1e40af)20',
              borderColor: 'var(--secondary-color, #1e40af)40',
              color: 'var(--text-color, #1f2937)',
            }}
          >
            <Star className="w-4 h-4 fill-current" style={{ color: 'var(--primary-color, #3b82f6)' }} />
            <span className={styles.badgeText}>{config.averageRatingDisplay}</span>
            <span className={styles.verified}>{config.reviewCountDisplay}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewsElement;
