import { FAQElementConfig } from '@/interfaces/leads-page';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface Props {
  config?: FAQElementConfig;
  isPreview?: boolean;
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
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleQuestion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="py-16 px-6 bg-muted/20">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{config.headerText}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get answers to the most common questions about our service
          </p>
        </div>

        <div className="space-y-4">
          {config.questions?.map((faq, index) => (
            <div
              key={index}
              className="bg-card rounded-2xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow duration-200"
            >
              <button
                onClick={() => toggleQuestion(index)}
                className="w-full px-8 py-6 text-left flex items-center justify-between hover:bg-muted/30 transition-colors"
              >
                <h3 className="text-lg font-semibold text-foreground pr-4">{faq.question}</h3>
                <div className="flex-shrink-0">
                  {openIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              {openIndex === index && (
                <div className="px-8 pb-6 border-t">
                  <div className="pt-6">
                    <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-muted-foreground mb-4">Still have questions?</p>
          <button className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors font-medium">
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
};

export default FAQElement;
