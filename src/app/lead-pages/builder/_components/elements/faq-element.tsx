import { FAQElementConfig } from '@/interfaces/leads-page';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface Props {
  config?: FAQElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const FAQElement: React.FC<Props> = ({
  config = {
    headerText: 'Frequently Asked Questions',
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
  },
  isPreview = false,
  selectedDevice = 'desktop',
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const getResponsiveStyles = () => {
    switch (selectedDevice) {
      case 'mobile':
        return {
          container: 'py-8 px-3',
          maxWidth: 'max-w-full',
          titleContainer: 'mb-6',
          title: 'text-xl font-bold mb-3',
          description: 'text-sm max-w-sm mx-auto',
          spacing: 'space-y-3',
          card: 'rounded-xl',
          button: 'px-4 py-4',
          question: 'text-base font-semibold pr-3',
          answer: 'px-4 pb-4',
          answerText: 'pt-4 text-sm leading-relaxed',
          contactContainer: 'mt-8',
          contactText: 'text-sm mb-3',
          contactButton: 'px-4 py-2 text-sm rounded-lg',
        };
      case 'tablet':
        return {
          container: 'py-12 px-4',
          maxWidth: 'max-w-3xl',
          titleContainer: 'mb-8',
          title: 'text-2xl font-bold mb-3',
          description: 'text-base max-w-xl mx-auto',
          spacing: 'space-y-3',
          card: 'rounded-xl',
          button: 'px-6 py-5',
          question: 'text-base font-semibold pr-4',
          answer: 'px-6 pb-5',
          answerText: 'pt-5 text-sm leading-relaxed',
          contactContainer: 'mt-10',
          contactText: 'text-sm mb-3',
          contactButton: 'px-5 py-2.5 text-sm rounded-lg',
        };
      case 'desktop':
      default:
        return {
          container: 'py-16 px-6',
          maxWidth: 'max-w-4xl',
          titleContainer: 'mb-12',
          title: 'text-3xl md:text-4xl font-bold mb-4',
          description: 'text-lg max-w-2xl mx-auto',
          spacing: 'space-y-4',
          card: 'rounded-2xl',
          button: 'px-8 py-6',
          question: 'text-lg font-semibold pr-4',
          answer: 'px-8 pb-6',
          answerText: 'pt-6 leading-relaxed',
          contactContainer: 'mt-12',
          contactText: 'mb-4',
          contactButton: 'px-6 py-3 rounded-xl',
        };
    }
  };

  const styles = getResponsiveStyles();

  const toggleQuestion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className={`${styles.container} bg-muted/20`}>
      <div className={`${styles.maxWidth} mx-auto`}>
        <div className={`text-center ${styles.titleContainer}`}>
          <h2 className={`${styles.title} text-foreground`}>{config.headerText}</h2>
          <p className={`${styles.description} text-muted-foreground`}>
            Get answers to the most common questions about our service
          </p>
        </div>

        <div className={styles.spacing}>
          {config.questions?.map((faq, index) => (
            <div
              key={index}
              className={`bg-card ${styles.card} shadow-sm border overflow-hidden hover:shadow-md transition-shadow duration-200`}
            >
              <button
                onClick={() => toggleQuestion(index)}
                className={`w-full ${styles.button} text-left flex items-center justify-between hover:bg-muted/30 transition-colors`}
              >
                <h3 className={`${styles.question} text-foreground`}>{faq.question}</h3>
                <div className="flex-shrink-0">
                  {openIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              {openIndex === index && (
                <div className={`${styles.answer} border-t`}>
                  <div className={styles.answerText}>
                    <p className="text-muted-foreground">{faq.answer}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className={`text-center ${styles.contactContainer}`}>
          <p className={`text-muted-foreground ${styles.contactText}`}>Still have questions?</p>
          <button className={`inline-flex items-center bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium ${styles.contactButton}`}>
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
};

export default FAQElement;
