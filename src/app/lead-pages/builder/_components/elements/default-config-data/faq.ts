import { FAQElementConfig } from '@/interfaces/leads-page';

const faqElementDefaultConfig: FAQElementConfig = {
  title: 'Frequently Asked Questions',
  subtitle: 'Get answers to the most common questions about our service',
  supportHeading: "Still have questions?",
  supportButtonLabel: "Contact Support",
  questions: [
    {
      question: 'How quickly can I see results?',
      answer:
        'Most of our clients start seeing results within the first 2-3 weeks of implementation. However, full optimization typically takes 60-90 days for maximum impact.',
    },
    {
      question: 'What makes your service different?',
      answer:
        'We combine cutting-edge technology with personalized strategy. Our team of experts works closely with you to understand your specific needs and deliver customized solutions that drive real results.',
    },
    {
      question: 'Do you offer a money-back guarantee?',
      answer:
        "Yes! We offer a 30-day money-back guarantee. If you're not completely satisfied with our service within the first 30 days, we'll refund your investment in full.",
    },
    {
      question: 'How much does it cost?',
      answer:
        'Our pricing is tailored to your specific needs and goals. We offer flexible packages starting from $299/month. Schedule a free consultation to get a personalized quote.',
    },
    {
      question: 'Do I need technical knowledge to get started?',
      answer:
        'Not at all! Our team handles all the technical aspects for you. We provide full setup, training, and ongoing support to ensure your success.',
    },
  ],
};

export default faqElementDefaultConfig;
