import { ReviewsElementConfig } from '@/interfaces/leads-page';

const reviewsElementDefaultConfig: ReviewsElementConfig = {
  title: 'What Our Customers Say',
  subtitle: "Don't just take our word for it - hear from our satisfied customers",
  showAvatars: true,
  displayStyle: 'grid',
  averageRatingDisplay: '4.9/5',
  reviewCountDisplay: 'based on 250+ reviews',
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
};

export default reviewsElementDefaultConfig;
