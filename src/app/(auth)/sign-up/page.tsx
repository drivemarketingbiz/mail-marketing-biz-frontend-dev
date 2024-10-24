"use client";

import { useState } from "react";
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
import { ArrowRightIcon, CheckIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import Link from "next/link";

const signUpSchema = z.object({
	fullName: z.string().min(2, "Full name must be at least 2 characters"),
	email: z.string().email("Invalid email address"),
	password: z.string().min(8, "Password must be at least 8 characters"),
	agreeTerms: z.boolean().refine((val) => val === true, {
		message: "You must agree to the terms and conditions",
	}),
});

export default function SignUp() {
	const [isLoading, setIsLoading] = useState(false);

	const form = useForm<z.infer<typeof signUpSchema>>({
		resolver: zodResolver(signUpSchema),
		defaultValues: {
			fullName: "",
			email: "",
			password: "",
			agreeTerms: false,
		},
	});

	function onSubmit(values: z.infer<typeof signUpSchema>) {
		setIsLoading(true);
		// Implement your sign-up logic here
		console.log(values);
		setTimeout(() => setIsLoading(false), 2000);
	}

	return (
		<div className="min-h-screen bg-[#EFFDE0] flex flex-col lg:flex-row">
			<div className="lg:w-1/3 p-8 lg:p-16 flex flex-col justify-center items-center">
				<div className="w-full max-w-md">
					<Link href="/" className="block mb-4">
						<Image src="/images/logo.png" width={40} height={40} alt="Logo" />
					</Link>
					<h1 className="text-4xl font-bold mb-4 text-primary">
						Start your journey with MooseMail
					</h1>
					<p className="text-lg text-gray-600 mb-8">
						Join thousands of marketers and entrepreneurs to supercharge your
						lead generation.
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
							name="password"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Password</FormLabel>
									<FormControl>
										<Input type="password" placeholder="••••••••" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="agreeTerms"
							render={({ field }) => (
								<FormItem className="flex flex-row items-start space-x-3 space-y-0">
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
						<Button type="submit" className="w-full" disabled={isLoading}>
							{isLoading ? (
								"Signing up..."
							) : (
								<>
									Sign Up <ArrowRightIcon className="ml-2" />
								</>
							)}
						</Button>
					</form>
				</Form>
				<p className="text-sm text-gray-600 mt-6 w-full max-w-md text-center">
					Already have an account?{" "}
					<Link href="/sign-in" className="text-primary hover:underline">
						Sign in
					</Link>
				</p>
			</div>
			<div className="lg:w-2/3 bg-[#DEF4C6] p-8 lg:p-16 flex flex-col justify-center items-center">
				<div className="max-w-md">
					<h2 className="text-3xl font-semibold mb-8 text-primary">
						Why choose MooseMail?
					</h2>
					{features.map((feature, index) => (
						<div key={index} className="flex items-start space-x-3 mb-6">
							<div className="mt-1">
								<CheckIcon className="h-5 w-5 text-green-500" />
							</div>
							<div>
								<h3 className="font-semibold text-lg">{feature.title}</h3>
								<p className="text-gray-600">{feature.description}</p>
							</div>
						</div>
					))}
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
	},
	{
		title: "Smart Email Verification",
		description:
			"Ensure your leads are valid with our advanced email verification system.",
	},
	{
		title: "Efficient Cold Outreach",
		description:
			"Reach potential customers quickly with our streamlined outreach tools.",
	},
	{
		title: "Comprehensive Analytics",
		description:
			"Track your campaign performance with detailed, actionable insights.",
	},
];
