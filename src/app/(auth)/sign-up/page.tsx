"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
	ArrowRightIcon,
	EyeOpenIcon,
	EyeClosedIcon,
} from "@radix-ui/react-icons";
import Image from "next/image";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { useApiMutation } from "@/hooks/useApi";
import { setCookie } from "cookies-next";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import GoogleIcon from "@/components/icons/google";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useState } from "react";
import { siteConfig } from "@/config/site";
import { useRouter } from "next/navigation";

// Feature Icons
const TeamIcon = ({ className }: { className?: string }) => (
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
		<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
		<circle cx="9" cy="7" r="4" />
		<path d="M22 21v-2a4 4 0 0 0-3-3.87" />
		<path d="M16 3.13a4 4 0 0 1 0 7.75" />
	</svg>
);

const RocketIcon = ({ className }: { className?: string }) => (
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
		<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
		<path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
		<path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
		<path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
	</svg>
);

const SecurityIcon = ({ className }: { className?: string }) => (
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
		<rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
		<path d="M7 11V7a5 5 0 0 1 10 0v4" />
	</svg>
);

const SupportIcon = ({ className }: { className?: string }) => (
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
		<path d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0z" />
	</svg>
);

const signUpSchema = z.object({
	fullName: z.string().min(2, "Full name must be at least 2 characters"),
	email: z.string().email("Invalid email address"),
	password: z.string().min(8, "Password must be at least 8 characters"),
	phoneNumber: z.string().optional(),
	agreeTerms: z.boolean().refine((val) => val === true, {
		message: "You must agree to the terms and conditions",
	}),
});

export default function SignUp() {
	const [showPassword, setShowPassword] = useState(false);
	const router = useRouter();

	const form = useForm<z.infer<typeof signUpSchema>>({
		resolver: zodResolver(signUpSchema),
		defaultValues: {
			fullName: "",
			email: "",
			password: "",
			phoneNumber: "",
			agreeTerms: false,
		},
	});

	const { toast } = useToast();

	const showErrorToast = useErrorToast();

	const { mutate: signupWithGoogle, isPending: signingupWithGoogle } =
		useApiMutation<any>("/auth/google", "POST", {
			onSuccess: (data: {
				success: boolean;
				data: { access_token: string; user: { id: string } };
			}) => {
				setCookie("authToken", data.data.access_token);

				window.location.href = siteConfig.redirectUrl;
			},
			onError: (error) => {
				console.error("Error during Google login:", error);
				showErrorToast(error);
			},
		});

	const { mutate: signupEmail, isPending: signingupEmail } = useApiMutation(
		"/auth/signup",
		"POST",
		{
			onSuccess: () => {
				router.push(
					`/sign-in?email=${encodeURIComponent(form.getValues("email"))}`
				);
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const login = useGoogleLogin({
		onSuccess: async (tokenResponse) => {
			try {
				const userInfo = await axios.get(
					"https://www.googleapis.com/oauth2/v3/userinfo",
					{
						headers: {
							Authorization: `Bearer ${tokenResponse.access_token}`,
						},
					}
				);

				signupWithGoogle({ params: {}, body: userInfo.data });
			} catch (error: any) {
				console.error(
					"Error during Google login:",
					error.response?.data || error.message
				);
			}
		},
		onError: (error) => showErrorToast(error),
	});

	function onSubmit(values: z.infer<typeof signUpSchema>) {
		signupEmail({
			params: {},
			body: {
				...values,
				firstName: values.fullName.split(" ")[0],
				lastName: values.fullName.split(" ")[1],
				phoneNumber: values.phoneNumber,
			},
		});
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-white to-primary/5 flex flex-col lg:flex-row overflow-hidden">
			{/* Left side - Form */}
			<div className="lg:w-1/3 p-8 lg:p-16 flex flex-col justify-center items-center relative z-10">
				<div className="w-full max-w-md">
					<Link
						href="/"
						className="block mb-6 transition-transform hover:scale-105"
					>
						<Image
							src="/images/logo.png"
							width={50}
							height={50}
							alt="Logo"
							className="drop-shadow-sm"
						/>
					</Link>
					<h1 className="text-4xl font-bold mb-3 text-primary bg-clip-text bg-gradient-to-r from-primary to-primary/80">
						Create your account
					</h1>
					<p className="text-lg text-gray-600 mb-8">
						Join thousands of marketers and entrepreneurs to supercharge your
						lead generation with {siteConfig.name}.
					</p>
				</div>

				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="space-y-4 w-full max-w-md"
					>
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
											<Input
												type={showPassword ? "text" : "password"}
												placeholder="••••••••"
												{...field}
											/>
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
										<Checkbox
											checked={field.value}
											onCheckedChange={field.onChange}
										/>
									</FormControl>
									<div className="space-y-1 leading-none">
										<FormLabel>
											I agree to the{" "}
											<Link
												href="/terms"
												className="text-primary hover:underline"
											>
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
							<span className="relative bg-background px-2 text-xs text-gray-500">
								OR CONTINUE WITH
							</span>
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
					Already have an account?{" "}
					<Link
						href="/sign-in"
						className="text-primary font-medium hover:underline"
					>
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
						<h2 className="text-3xl font-bold mb-6">
							Why choose {siteConfig.name}?
						</h2>
						<p className="text-white/80 text-lg mb-8">
							Our platform provides everything you need to generate, verify, and
							connect with high-quality leads.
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
		title: "Powerful Lead Generation",
		description:
			"Collect millions of emails from various social media platforms effortlessly.",
		icon: RocketIcon,
	},
	{
		title: "Smart Email Verification",
		description:
			"Ensure your leads are valid with our advanced email verification system.",
		icon: SecurityIcon,
	},
	{
		title: "Efficient Cold Outreach",
		description:
			"Reach potential customers quickly with our streamlined outreach tools.",
		icon: TeamIcon,
	},
	{
		title: "Comprehensive Analytics",
		description:
			"Track your campaign performance with detailed, actionable insights.",
		icon: SupportIcon,
	},
];
