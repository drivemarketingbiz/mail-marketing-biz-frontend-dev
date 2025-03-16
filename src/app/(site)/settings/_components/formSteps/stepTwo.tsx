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
	Info,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

interface StepTwoProps {
	form: UseFormReturn<z.infer<typeof formSchema>>;
	handleNextStep: () => Promise<void>;
	handlePreviousStep: () => void;
	isSubmitting?: boolean;
}

export default function StepTwo({
	form,
	handleNextStep,
	handlePreviousStep,
	isSubmitting = false,
}: StepTwoProps) {
	// Common business types for dropdown
	const businessTypes = [
		{ value: "LLC", label: "Limited Liability Company (LLC)" },
		{ value: "Corporation", label: "Corporation" },
		{ value: "Sole Proprietorship", label: "Sole Proprietorship" },
		{ value: "Partnership", label: "Partnership" },
		{ value: "Non-Profit", label: "Non-Profit Organization" },
		{ value: "Government", label: "Government Entity" },
	];

	// Common company types for dropdown
	const companyTypes = [
		{ value: "PRIVATE_PROFIT", label: "Private For-Profit" },
		{ value: "PUBLIC_PROFIT", label: "Public For-Profit" },
		{ value: "NON_PROFIT", label: "Non-Profit" },
		{ value: "GOVERNMENT", label: "Government" },
		{ value: "EDUCATIONAL", label: "Educational" },
	];

	// Common industries for dropdown
	const industries = [
		{ value: "Technology", label: "Technology" },
		{ value: "Healthcare", label: "Healthcare" },
		{ value: "Finance", label: "Finance & Banking" },
		{ value: "Retail", label: "Retail & E-commerce" },
		{ value: "Education", label: "Education" },
		{ value: "Manufacturing", label: "Manufacturing" },
		{ value: "Real Estate", label: "Real Estate" },
		{ value: "Transportation", label: "Transportation & Logistics" },
		{ value: "Hospitality", label: "Hospitality & Tourism" },
		{ value: "Media", label: "Media & Entertainment" },
		{ value: "Other", label: "Other" },
	];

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
					representative. This information is required for A2P 10DLC
					registration.
				</p>
			</div>

			<div className="bg-card rounded-lg p-5 border shadow-sm">
				<div className="flex items-start gap-3 mb-5">
					<div className="bg-primary/10 p-2 rounded-full mt-0.5">
						<Building2 className="h-5 w-5 text-primary" />
					</div>
					<div className="flex-1">
						<div className="flex items-center gap-2">
							<h3 className="text-base font-medium">Company Information</h3>
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Info className="h-4 w-4 text-muted-foreground cursor-help" />
									</TooltipTrigger>
									<TooltipContent className="max-w-80">
										This information must match your official business records.
										Accuracy is important for successful registration.
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</div>
						<p className="text-sm text-muted-foreground">
							Enter your official business details as they appear on legal
							documents
						</p>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<FormField
						control={form.control}
						name="businessDetails.legalBusinessName"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-2">
									<FormLabel>Legal Business Name</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												Enter the full legal name of your business as it appears
												on official documents
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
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
								<Select
									onValueChange={field.onChange}
									defaultValue={field.value}
								>
									<FormControl>
										<SelectTrigger>
											<SelectValue placeholder="Select business type" />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										{businessTypes.map((type) => (
											<SelectItem key={type.value} value={type.value}>
												{type.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="companyType"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-2">
									<FormLabel>Company Type</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												Select the type of company for A2P 10DLC registration
												purposes
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<Select
									onValueChange={field.onChange}
									defaultValue={field.value}
								>
									<FormControl>
										<SelectTrigger>
											<SelectValue placeholder="Select company type" />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										{companyTypes.map((type) => (
											<SelectItem key={type.value} value={type.value}>
												{type.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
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
								<Select
									onValueChange={field.onChange}
									defaultValue={field.value}
								>
									<FormControl>
										<SelectTrigger>
											<SelectValue placeholder="Select your industry" />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										{industries.map((industry) => (
											<SelectItem key={industry.value} value={industry.value}>
												{industry.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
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
								<FormDescription className="text-xs">
									Must include https:// or http:// (e.g., https://example.com)
								</FormDescription>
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
								<FormDescription className="text-xs">
									List the geographic regions where your business operates
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="businessDetails.businessAddress"
						render={({ field }) => (
							<FormItem className="md:col-span-2 flex flex-col space-y-1.5">
								<div className="flex items-center gap-2">
									<FormLabel>Business Address</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												Enter your complete business address including street,
												city, state/province, postal code, and country
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<FormControl>
									<Textarea
										placeholder="Enter complete business address"
										className="min-h-24 resize-none"
										{...field}
									/>
								</FormControl>
								<FormDescription className="text-xs">
									Format: Street Address, City, State/Province, Postal Code,
									Country
								</FormDescription>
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
					<div className="flex-1">
						<div className="flex items-center gap-2">
							<h3 className="text-base font-medium">
								Authorized Representative
							</h3>
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Info className="h-4 w-4 text-muted-foreground cursor-help" />
									</TooltipTrigger>
									<TooltipContent className="max-w-80">
										This should be a person with legal authority to register on
										behalf of your business. Typically an owner, executive, or
										authorized manager.
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</div>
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
								<FormDescription className="text-xs">
									Legal name of the authorized representative
								</FormDescription>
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
								<FormDescription className="text-xs">
									Official position within the company
								</FormDescription>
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
								<FormDescription className="text-xs">
									Business email of the authorized representative
								</FormDescription>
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
								<FormDescription className="text-xs">
									Include country code (e.g., +1 for US/Canada)
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</div>

			<div className="flex justify-between pt-6 mt-6 border-t md:flex">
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
					className="gap-2"
					disabled={isSubmitting}
				>
					{isSubmitting ? "Submitting..." : "Submit Registration"}
					<ArrowRight className="h-4 w-4" />
				</Button>
			</div>
		</motion.div>
	);
}
