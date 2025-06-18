import { FormElementConfig } from '@/interfaces/leads-page';

const formElementDefaultConfig: FormElementConfig = {
  title: 'Get Your Free Quote Today',
  description: "Fill out the form below and we'll get back to you within 24 hours",
  useDefaultForm: true,
  thankyouContent: {
    title: 'Thank you!',
    description:
      'This is the page shown after someone submits your form. Use it to thank them, confirm their submission, or guide them to the next step',
    buttonText: 'Back to Form',
  },
};

export default formElementDefaultConfig;
