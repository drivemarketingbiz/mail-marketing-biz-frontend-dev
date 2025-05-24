"use client";

import Footer from "../_sections/footer";
import Navbar from "../_sections/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MdEmail } from "react-icons/md";
import Link from "next/link";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { siteConfig } from "@/config/site";

const contactFormSchema = z.object({
	firstName: z.string().min(2, "First name must be at least 2 characters"),
	lastName: z.string().min(2, "Last name must be at least 2 characters"),
	email: z.string().email("Please enter a valid email address"),
	subject: z.string().min(5, "Subject must be at least 5 characters"),
	message: z.string().min(20, "Message must be at least 20 characters"),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

const contactInfo = [
	{
		icon: <MdEmail className="w-6 h-6 text-primary" />,
		title: "Email",
		details: "support@marketing.biz",
		description: "Email us for general inquiries",
	},
];

export default function Contact() {
	const form = useForm<ContactFormValues>({
		resolver: zodResolver(contactFormSchema),
		defaultValues: {
			firstName: "",
			lastName: "",
			email: "",
			subject: "",
			message: "",
		},
	});

	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const { mutate: sendMessage, isPending } = useApiMutation(
		"/contact",
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Message sent successfully",
					description: "We'll get back to you as soon as possible.",
				});
				form.reset();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	function onSubmit(values: ContactFormValues) {
		sendMessage({
			params: {},
			body: values,
		});
	}

	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								Get in Touch
							</h1>
							<p className="text-lg md:text-xl text-gray-600">
								Have questions about {siteConfig.name}? We&apos;re here to help.
								Send us a message and we&apos;ll get back to you as soon as
								possible.
							</p>
						</div>

						<div className="w-full max-w-6xl mx-auto grid md:grid-cols-2 gap-12 mt-8">
							{/* Contact Form */}
							<div className="bg-background p-8 rounded-lg shadow-sm">
								<h2 className="text-2xl font-bold text-primary mb-6">
									Send us a Message
								</h2>
								<Form {...form}>
									<form
										onSubmit={form.handleSubmit(onSubmit)}
										className="space-y-6"
									>
										<div className="grid grid-cols-2 gap-4">
											<FormField
												control={form.control}
												name="firstName"
												render={({ field }) => (
													<FormItem className="space-y-2">
														<FormLabel>First Name</FormLabel>
														<FormControl>
															<Input
																placeholder="Enter your first name"
																{...field}
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
											<FormField
												control={form.control}
												name="lastName"
												render={({ field }) => (
													<FormItem className="space-y-2">
														<FormLabel>Last Name</FormLabel>
														<FormControl>
															<Input
																placeholder="Enter your last name"
																{...field}
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
										</div>
										<FormField
											control={form.control}
											name="email"
											render={({ field }) => (
												<FormItem className="space-y-2">
													<FormLabel>Email</FormLabel>
													<FormControl>
														<Input
															type="email"
															placeholder="Enter your email address"
															{...field}
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
										<FormField
											control={form.control}
											name="subject"
											render={({ field }) => (
												<FormItem className="space-y-2">
													<FormLabel>Subject</FormLabel>
													<FormControl>
														<Input
															placeholder="What would you like to discuss?"
															{...field}
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
										<FormField
											control={form.control}
											name="message"
											render={({ field }) => (
												<FormItem className="space-y-2">
													<FormLabel>Message</FormLabel>
													<FormControl>
														<Textarea
															placeholder="Please provide details about your inquiry..."
															className="min-h-[150px]"
															{...field}
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
										<Button
											className="w-full"
											type="submit"
											disabled={isPending}
										>
											{isPending ? "Sending..." : "Send Message"}
										</Button>
									</form>
								</Form>
							</div>

							{/* Contact Information */}
							<div className="space-y-8">
								<div className="bg-[#DEF4C6] p-8 rounded-lg">
									<h2 className="text-2xl font-bold text-primary mb-6">
										Contact Information
									</h2>
									<div className="space-y-6">
										{contactInfo.map((info, index) => (
											<div key={index} className="flex gap-4">
												<div className="w-12 h-12 bg-background rounded-lg flex items-center justify-center shrink-0">
													{info.icon}
												</div>
												<div>
													<h3 className="font-semibold text-lg text-primary">
														{info.title}
													</h3>
													<p className="text-gray-600 font-medium">
														{info.details}
													</p>
													<p className="text-sm text-gray-500">
														{info.description}
													</p>
												</div>
											</div>
										))}
									</div>
								</div>

								<div className="bg-[#DEF4C6] p-8 rounded-lg">
									<h2 className="text-2xl font-bold text-primary mb-4">FAQ</h2>
									<p className="text-gray-600 mb-4">
										Find quick answers to common questions in our FAQ section.
									</p>
									<Link href="/faq">
										<Button variant="outline" className="w-full">
											Visit FAQ Page
										</Button>
									</Link>
								</div>
							</div>
						</div>
					</div>
				</div>
			</main>
			<Footer />
		</>
	);
}
