'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { EyeOpenIcon, EyeClosedIcon } from '@radix-ui/react-icons';
import Image from 'next/image';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import GoogleIcon from '@/components/icons/google';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { useApiMutation } from '@/hooks/useApi';
import { setCookie, deleteCookie } from 'cookies-next';
import { useErrorToast } from '@/hooks/useErrorToast';
import { Response } from '@/interfaces/response';
import { useSearchParams } from 'next/navigation';
import { siteConfig } from '@/config/site';

const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

// Feature Icons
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

export default function SignIn() {
  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');
  const priceId = searchParams.get('priceId');
  const emailFromSignup = searchParams.get('email');
  const originalUrl = searchParams.get('originalUrl');

  const showErrorToast = useErrorToast();

  const [showPassword, setShowPassword] = useState(false);

  const { mutate: signInEmail, isPending: signingInEmail } = useApiMutation<
    Response<{ access_token: string }>
  >('/auth/signin', 'POST', {
    onSuccess: (data) => {
      setCookie('authToken', data.data.access_token);

      if (redirect === 'checkout' && priceId) {
        window.location.href = `/checkout?priceId=${priceId}`;
      } else if (originalUrl) {
        window.location.href = originalUrl;
      } else {
        window.location.href = siteConfig.redirectUrl;
      }
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  const { mutate: signupWithGoogle, isPending: signingupWithGoogle } = useApiMutation<any>(
    '/auth/google',
    'POST',
    {
      onSuccess: (data: { success: boolean; data: { access_token: string; user: { id: string } } }) => {
        setCookie('authToken', data.data.access_token);

        if (redirect === 'checkout' && priceId) {
          window.location.href = `/checkout?priceId=${priceId}`;
        } else if (originalUrl) {
          window.location.href = originalUrl;
        } else {
          window.location.href = siteConfig.redirectUrl;
        }
      },
      onError: (error) => {
        console.error('Error during Google login:', error);
      },
    },
  );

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
    onError: () => console.error('Google Login Error'),
  });

  function onSubmit(values: z.infer<typeof signInSchema>) {
    signInEmail({ params: {}, body: values });
  }

  useEffect(() => {
    deleteCookie('authToken');
  }, []);

  useEffect(() => {
    if (emailFromSignup) {
      form.setValue('email', emailFromSignup);
    }
  }, [emailFromSignup, form]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-primary/5 flex flex-col lg:flex-row overflow-hidden">
      {/* Left side - Form */}
      <div className="lg:w-1/3 p-8 lg:p-16 flex flex-col justify-center items-center relative z-10">
        <div className="w-full max-w-md">
          <Link href="/" className="block mb-6 transition-transform hover:scale-105">
            <Image src="/images/logo.png" width={80} height={80} alt="Logo" className="drop-shadow-sm" />
          </Link>
          <h1 className="text-4xl font-bold mb-3 text-primary bg-clip-text bg-gradient-to-r from-primary to-primary/80">
            Welcome back
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Sign in to your {siteConfig.name} account to continue your lead generation journey.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full max-w-md">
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
            <div className="flex justify-between items-center">
              <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                Forgot Password?
              </Link>
            </div>
            <Button type="submit" className="w-full" loading={signingInEmail}>
              Sign In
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
              <span className="ml-2">Sign In with Google</span>
            </Button>
          </form>
        </Form>

        <p className="text-sm text-gray-600 mt-6 w-full max-w-md text-center">
          Don&apos;t have an account?{' '}
          <Link href="/sign-up" className="text-primary font-medium hover:underline">
            Create an account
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
            <h2 className="text-3xl font-bold mb-6">Supercharge Your Lead Generation</h2>
            <p className="text-white/80 text-lg mb-8">
              Join hundreds of business owners supercharging their lead generation. Get 1,000 free SMS
              conversations and 1,000 free emails per month!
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
