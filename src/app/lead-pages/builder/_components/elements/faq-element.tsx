import { FAQElementConfig } from '@/interfaces/leads-page';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface Props {
  config: FAQElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const FAQElement: React.FC<Props> = ({ config, isPreview = false, selectedDevice = 'desktop' }) => {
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
    <div className={styles.container} style={{ backgroundColor: 'var(--secondary-color, #1e40af)10' }}>
      <div className={`${styles.maxWidth} mx-auto`}>
        <div className={`text-center ${styles.titleContainer}`}>
          <h2 className={styles.title} style={{ color: 'var(--primary-color, #3b82f6)' }}>
            {config.title}
          </h2>
          <p className={`${styles.description} opacity-80`} style={{ color: 'var(--text-color, #1f2937)' }}>
            {config.subtitle}
          </p>
        </div>

        <div className={styles.spacing}>
          {config.questions?.map((faq, index) => (
            <div
              key={index}
              className={`${styles.card} shadow-sm border overflow-hidden hover:shadow-md transition-shadow duration-200`}
              style={{
                backgroundColor: 'var(--background-color, #ffffff)',
                borderColor: 'var(--primary-color, #3b82f6)20',
              }}
            >
              <button
                onClick={() => toggleQuestion(index)}
                className={`w-full ${styles.button} text-left flex items-center justify-between transition-colors`}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--primary-color, #3b82f6)10';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <h3 className={`${styles.question}`} style={{ color: 'var(--text-color, #1f2937)' }}>
                  {faq.question}
                </h3>
                <div className="flex-shrink-0">
                  {openIndex === index ? (
                    <ChevronUp className="w-5 h-5" style={{ color: 'var(--primary-color, #3b82f6)' }} />
                  ) : (
                    <ChevronDown className="w-5 h-5" style={{ color: 'var(--primary-color, #3b82f6)' }} />
                  )}
                </div>
              </button>

              {openIndex === index && (
                <div
                  className={`${styles.answer} border-t`}
                  style={{ borderColor: 'var(--primary-color, #3b82f6)20' }}
                >
                  <div className={styles.answerText}>
                    <p className="opacity-80" style={{ color: 'var(--text-color, #1f2937)' }}>
                      {faq.answer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className={`text-center ${styles.contactContainer}`}>
          <p className={`${styles.contactText} opacity-80`} style={{ color: 'var(--text-color, #1f2937)' }}>
            {config.supportHeading}
          </p>
          <button
            className={`inline-flex items-center transition-colors font-medium ${styles.contactButton}`}
            style={{
              backgroundColor: 'var(--primary-color, #3b82f6)',
              color: '#ffffff',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--primary-color, #3b82f6)90';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--primary-color, #3b82f6)';
            }}
          >
            {config.supportButtonLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FAQElement;
