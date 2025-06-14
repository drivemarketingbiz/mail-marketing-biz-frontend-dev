import { ReviewsElementConfig } from '@/interfaces/leads-page';

const reviewsElementDefaultConfig: ReviewsElementConfig = {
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
};

export default reviewsElementDefaultConfig;
