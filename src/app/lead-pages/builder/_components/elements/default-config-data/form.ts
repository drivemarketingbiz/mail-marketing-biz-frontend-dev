import { FormElementConfig } from '@/interfaces/leads-page';

const formElementDefaultConfig: FormElementConfig = {
  title: 'Get In Touch',
  description: "We'd love to hear from you. Fill out the form below and we'll get back to you as soon as possible.",
  thankyouContent: {
    title: 'Thank you!',
    description:
      'This is the page shown after someone submits your form. Use it to thank them, confirm their submission, or guide them to the next step',
    buttonText: 'Back to Form',
  },
};

export default formElementDefaultConfig;
