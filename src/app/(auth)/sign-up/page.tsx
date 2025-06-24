'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowRightIcon, EyeOpenIcon, EyeClosedIcon } from '@radix-ui/react-icons';
import Image from 'next/image';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { useApiMutation } from '@/hooks/useApi';
import { setCookie } from 'cookies-next';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import GoogleIcon from '@/components/icons/google';
import { useErrorToast } from '@/hooks/useErrorToast';
import { useState } from 'react';
import { siteConfig } from '@/config/site';
import { useRouter } from 'next/navigation';

const LeadFormsIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <path d="M8 12h8" />
    <path d="M8 16h6" />
    <path d="M8 8h8" />
  </svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
    <line x1="16" x2="16" y1="2" y2="6" />
    <line x1="8" x2="8" y1="2" y2="6" />
    <line x1="3" x2="21" y1="10" y2="10" />
    <path d="M8 14h.01" />
    <path d="M12 14h.01" />
    <path d="M16 14h.01" />
    <path d="M8 18h.01" />
    <path d="M12 18h.01" />
  </svg>
);

const SmsIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <path d="M8 10h.01" />
    <path d="M12 10h.01" />
    <path d="M16 10h.01" />
  </svg>
);

const EmailNurturingIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    <path d="M16 19h6" />
    <path d="M19 16v6" />
  </svg>
);

const signUpSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phoneNumber: z.string().optional(),
  agreeTerms: z.boolean().refine((val) => val === true, {
    message: 'You must agree to the terms and conditions',
  }),
});

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      phoneNumber: '',
      agreeTerms: false,
    },
  });

  const showErrorToast = useErrorToast();

  const { mutate: signupWithGoogle, isPending: signingupWithGoogle } = useApiMutation<any>(
    '/auth/google',
    'POST',
    {
      onSuccess: (data: { success: boolean; data: { access_token: string; user: { id: string } } }) => {
        setCookie('authToken', data.data.access_token);

        // New users from Google signup should go to onboarding
        window.location.href = '/onboard';
      },
      onError: (error) => {
        console.error('Error during Google login:', error);
        showErrorToast(error);
      },
    },
  );

  const { mutate: signupEmail, isPending: signingupEmail } = useApiMutation('/auth/signup', 'POST', {
    onSuccess: () => {
      router.push(`/sign-in?email=${encodeURIComponent(form.getValues('email'))}`);
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });

        signupWithGoogle({ params: {}, body: userInfo.data });
      } catch (error: any) {
        console.error('Error during Google login:', error.response?.data || error.message);
      }
    },
    onError: (error) => showErrorToast(error),
  });

  function onSubmit(values: z.infer<typeof signUpSchema>) {
    signupEmail({
      params: {},
      body: {
        ...values,
        firstName: values.fullName.split(' ')[0],
        lastName: values.fullName.split(' ')[1],
        phoneNumber: values.phoneNumber,
      },
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-primary/5 flex flex-col lg:flex-row overflow-hidden">
      {/* Left side - Form */}
      <div className="lg:w-1/3 p-8 lg:p-16 flex flex-col justify-center items-center relative z-10">
        <div className="w-full max-w-md">
          <Link href="/" className="block mb-6 transition-transform hover:scale-105">
            <Image src="/images/logo.png" width={80} height={80} alt="Logo" className="drop-shadow-sm" />
          </Link>
          <h1 className="text-4xl font-bold mb-3 text-primary bg-clip-text bg-gradient-to-r from-primary to-primary/80">
            Create your account
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Join hundreds of business owners supercharging their lead generation. Get 1,000 free SMS
            conversations and 1,000 free emails per month!
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full max-w-md">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="john@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 (555) 123-4567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input type={showPassword ? 'text' : 'password'} placeholder="••••••••" {...field} />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeClosedIcon className="h-5 w-5" />
                        ) : (
                          <EyeOpenIcon className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="agreeTerms"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 py-2">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      I agree to the{' '}
                      <Link href="/terms" className="text-primary hover:underline">
                        terms and conditions
                      </Link>
                    </FormLabel>
                  </div>
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" loading={signingupEmail}>
              Sign Up <ArrowRightIcon className="ml-2" />
            </Button>

            <div className="relative flex items-center justify-center my-4">
              <Separator className="absolute w-full" />
              <span className="relative bg-background px-2 text-xs text-gray-500">OR CONTINUE WITH</span>
            </div>

            <Button
              variant="outline"
              onClick={() => login()}
              loading={signingupWithGoogle}
              className="w-full"
              type="button"
            >
              <GoogleIcon />
              <span className="ml-2">Sign up with Google</span>
            </Button>
          </form>
        </Form>

        <p className="text-sm text-gray-600 mt-6 w-full max-w-md text-center">
          Already have an account?{' '}
          <Link href="/sign-in" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>

      {/* Right side - Features */}
      <div className="lg:w-2/3 bg-primary p-8 lg:p-16 flex flex-col justify-center items-center text-white relative overflow-hidden">
        {/* Abstract shapes in background */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-background/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-background/10 rounded-full blur-3xl -ml-48 -mb-48"></div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-10">
            <h2 className="text-3xl font-bold mb-6">Why choose {siteConfig.name}?</h2>
            <p className="text-white/80 text-lg mb-8">
              Our platform provides everything you need to generate, verify, and connect with high-quality
              leads.
            </p>
          </div>

          <div className="space-y-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex items-start space-x-4 bg-background/10 p-4 rounded-xl backdrop-blur-sm transition-all duration-300 hover:bg-background/20"
              >
                <div className="mt-1 bg-background/20 p-2 rounded-lg">
                  <feature.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{feature.title}</h3>
                  <p className="text-white/80">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    title: 'Lead Forms',
    description:
      'Create beautiful, high-converting forms to capture leads seamlessly across all your marketing channels.',
    icon: LeadFormsIcon,
  },
  {
    title: 'Booking Calendar',
    description:
      'Let prospects schedule meetings with you automatically using our integrated calendar system.',
    icon: CalendarIcon,
  },
  {
    title: 'SMS Conversations',
    description: 'Engage with leads instantly through SMS and turn conversations into conversions.',
    icon: SmsIcon,
  },
  {
    title: 'Email Nurturing',
    description:
      'Automate personalized email sequences to nurture leads and guide them through your sales funnel.',
    icon: EmailNurturingIcon,
  },
];
