import { ReviewsElementConfig } from '@/interfaces/leads-page';
import { Star, Quote } from 'lucide-react';

interface Props {
  config?: ReviewsElementConfig;
  isPreview?: boolean;
}

const ReviewsElement: React.FC<Props> = ({
  config = {
    showAvatars: true,
    displayStyle: 'grid',
    reviews: [
      {
        name: 'Sarah Johnson',
        rating: 5,
        comment: 'Outstanding service! They exceeded all my expectations and delivered results quickly.',
        avatar: undefined,
      },
      {
        name: 'Michael Chen',
        rating: 5,
        comment: 'Professional, reliable, and incredibly knowledgeable. Highly recommend!',
        avatar: undefined,
      },
      {
        name: 'Emily Rodriguez',
        rating: 5,
        comment: 'The best decision I made for my business. Results speak for themselves.',
        avatar: undefined,
      },
    ],
  },
  isPreview = false,
}) => {
  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < rating ? 'text-yellow-500 fill-current' : 'text-muted-foreground/30'}`}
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
    <div className="py-16 px-6 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">What Our Customers Say</h2>
          <p className="text-lg text-muted-foreground">
            Don't just take our word for it - hear from our satisfied customers
          </p>
        </div>

        <div
          className={`grid gap-8 ${
            config.displayStyle === 'grid'
              ? 'md:grid-cols-2 lg:grid-cols-3'
              : 'md:grid-cols-1 max-w-4xl mx-auto'
          }`}
        >
          {config.reviews?.map((review, index) => (
            <div
              key={index}
              className="bg-card rounded-2xl p-8 relative hover:shadow-sm transition-shadow duration-300 border"
            >
              <div className="absolute -top-3 left-8">
                <div className="bg-primary text-primary-foreground p-2 rounded-full">
                  <Quote className="w-4 h-4" />
                </div>
              </div>

              <div className="mb-6">{renderStars(review.rating)}</div>

              <blockquote className="text-card-foreground leading-relaxed mb-6 text-base">
                "{review.comment}"
              </blockquote>

              <div className="flex items-center gap-4">
                {config.showAvatars && (
                  <div className="flex-shrink-0">
                    {review.avatar ? (
                      <img
                        src={review.avatar}
                        alt={review.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                        {getInitials(review.name)}
                      </div>
                    )}
                  </div>
                )}
                <div>
                  <div className="font-semibold text-foreground">{review.name}</div>
                  <div className="text-sm text-muted-foreground">Verified Customer</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <div className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-4 py-2 rounded-full border">
            <Star className="w-4 h-4 fill-current" />
            <span className="font-semibold">4.9/5</span>
            <span className="text-sm">based on 250+ reviews</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewsElement;
