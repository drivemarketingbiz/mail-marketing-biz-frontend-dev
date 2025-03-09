"use client";

import { UseFormReturn } from "react-hook-form";
import * as z from "zod";
import { formSchema } from "../formSchema";
import { Button } from "@/components/ui/button";
import {
	FormField,
	FormItem,
	FormLabel,
	FormControl,
	FormDescription,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
	Building2,
	User,
	Globe,
	MapPin,
	Mail,
	Phone,
	Briefcase,
	ArrowRight,
	ArrowLeft,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StepTwoProps {
	form: UseFormReturn<z.infer<typeof formSchema>>;
	handleNextStep: () => Promise<void>;
	handlePreviousStep: () => void;
}

export default function StepTwo({
	form,
	handleNextStep,
	handlePreviousStep,
}: StepTwoProps) {
	return (
		<motion.div
			className="space-y-8"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.4 }}
		>
			<div className="space-y-2">
				<h2 className="text-xl font-semibold">Business Details</h2>
				<p className="text-muted-foreground">
					Provide detailed information about your business and authorized
					representative.
				</p>
			</div>

			<div className="bg-card rounded-lg p-5 border shadow-sm">
				<div className="flex items-start gap-3 mb-5">
					<div className="bg-primary/10 p-2 rounded-full mt-0.5">
						<Building2 className="h-5 w-5 text-primary" />
					</div>
					<div>
						<h3 className="text-base font-medium">Company Information</h3>
						<p className="text-sm text-muted-foreground">
							Enter your official business details
						</p>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<FormField
						control={form.control}
						name="businessDetails.legalBusinessName"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<FormLabel>Legal Business Name</FormLabel>
								<FormControl>
									<Input placeholder="Enter legal business name" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="businessDetails.businessType"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<FormLabel>Business Type</FormLabel>
								<FormControl>
									<Input
										placeholder="e.g. LLC, Corporation, Partnership"
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="businessDetails.industry"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<FormLabel>Industry</FormLabel>
								<FormControl>
									<Input placeholder="e.g. Technology, Healthcare" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="businessDetails.websiteUrl"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-1.5">
									<FormLabel>Website URL</FormLabel>
									<Globe className="h-3.5 w-3.5 text-muted-foreground" />
								</div>
								<FormControl>
									<Input placeholder="https://example.com" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="businessDetails.regionsOfOperation"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-1.5">
									<FormLabel>Regions of Operation</FormLabel>
									<MapPin className="h-3.5 w-3.5 text-muted-foreground" />
								</div>
								<FormControl>
									<Input placeholder="e.g. North America, Europe" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="businessDetails.businessAddress"
						render={({ field }) => (
							<FormItem className="md:col-span-2 flex flex-col space-y-1.5">
								<FormLabel>Business Address</FormLabel>
								<FormControl>
									<Textarea
										placeholder="Enter complete business address"
										className="min-h-24 resize-none"
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</div>

			<div className="bg-card rounded-lg p-5 border shadow-sm">
				<div className="flex items-start gap-3 mb-5">
					<div className="bg-primary/10 p-2 rounded-full mt-0.5">
						<User className="h-5 w-5 text-primary" />
					</div>
					<div>
						<h3 className="text-base font-medium">Authorized Representative</h3>
						<p className="text-sm text-muted-foreground">
							Person authorized to register on behalf of the business
						</p>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<FormField
						control={form.control}
						name="authorizedRepresentative.name"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<FormLabel>Full Name</FormLabel>
								<FormControl>
									<Input placeholder="Enter full name" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="authorizedRepresentative.title"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-1.5">
									<FormLabel>Job Title</FormLabel>
									<Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
								</div>
								<FormControl>
									<Input placeholder="e.g. CEO, Director" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="authorizedRepresentative.email"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-1.5">
									<FormLabel>Email Address</FormLabel>
									<Mail className="h-3.5 w-3.5 text-muted-foreground" />
								</div>
								<FormControl>
									<Input
										type="email"
										placeholder="name@example.com"
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="authorizedRepresentative.phone"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-1.5">
									<FormLabel>Phone Number</FormLabel>
									<Phone className="h-3.5 w-3.5 text-muted-foreground" />
								</div>
								<FormControl>
									<Input placeholder="+1 (555) 123-4567" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</div>

			<div className="flex justify-between pt-4">
				<Button
					type="button"
					variant="outline"
					onClick={handlePreviousStep}
					className="gap-2"
				>
					<ArrowLeft className="h-4 w-4" />
					Back to Business Information
				</Button>
				<Button
					type="button"
					onClick={handleNextStep}
					size="lg"
					className="gap-2 px-6"
				>
					Continue to Campaign Information
					<ArrowRight className="h-4 w-4" />
				</Button>
			</div>
		</motion.div>
	);
}
