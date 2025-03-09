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
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Building2, Info } from "lucide-react";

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
	// If user doesn't need a secondary profile but somehow ended up on step 2
	if (!form.watch("hasSecondaryProfile")) {
		return (
			<div className="space-y-6">
				<div className="bg-muted/50 p-4 rounded-lg mb-6">
					<h4 className="font-medium mb-2 flex items-center gap-2">
						<Info className="h-4 w-4 text-primary" />
						Secondary Profile Not Required
					</h4>
					<p className="text-sm text-muted-foreground">
						You've chosen not to create a secondary customer profile. You can
						proceed to the next step or go back to change your selection.
					</p>
				</div>

				<div className="flex justify-between mt-6">
					<Button type="button" variant="outline" onClick={handlePreviousStep}>
						Previous Step
					</Button>
					<Button type="button" onClick={handleNextStep}>
						Next Step
					</Button>
				</div>
			</div>
		);
	}

	// Normal step 2 content for users who need a secondary profile
	return (
		<div className="space-y-6">
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div className="space-y-6 md:col-span-2">
					<h4 className="font-medium text-sm border-b pb-2">
						Business Information
					</h4>

					<FormField
						control={form.control}
						name="businessDetails.legalBusinessName"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Legal Business Name</FormLabel>
								<FormControl>
									<Input placeholder="Enter legal business name" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<FormField
							control={form.control}
							name="businessDetails.businessType"
							render={({ field }) => (
								<FormItem>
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
											<SelectItem value="Corporation">Corporation</SelectItem>
											<SelectItem value="LLC">LLC</SelectItem>
											<SelectItem value="Partnership">Partnership</SelectItem>
											<SelectItem value="Sole Proprietorship">
												Sole Proprietorship
											</SelectItem>
											<SelectItem value="Non-Profit">Non-Profit</SelectItem>
											<SelectItem value="Government">Government</SelectItem>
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
								<FormItem>
									<FormLabel>Industry</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select industry" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="Technology">Technology</SelectItem>
											<SelectItem value="Healthcare">Healthcare</SelectItem>
											<SelectItem value="Finance">Finance</SelectItem>
											<SelectItem value="Retail">Retail</SelectItem>
											<SelectItem value="Education">Education</SelectItem>
											<SelectItem value="Manufacturing">
												Manufacturing
											</SelectItem>
											<SelectItem value="Services">Services</SelectItem>
											<SelectItem value="Other">Other</SelectItem>
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<FormField
						control={form.control}
						name="businessDetails.websiteUrl"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Website URL</FormLabel>
								<FormControl>
									<Input placeholder="https://example.com" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<FormField
							control={form.control}
							name="businessDetails.regionsOfOperation"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Regions of Operations</FormLabel>
									<FormControl>
										<Input
											placeholder="e.g., United States, Canada"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="businessDetails.businessAddress"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Business Address</FormLabel>
									<FormControl>
										<Input placeholder="Enter business address" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
				</div>

				<div className="space-y-6 md:col-span-2">
					<h4 className="font-medium text-sm border-b pb-2">
						Authorized Representative
					</h4>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<FormField
							control={form.control}
							name="authorizedRepresentative.name"
							render={({ field }) => (
								<FormItem>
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
								<FormItem>
									<FormLabel>Job Title</FormLabel>
									<FormControl>
										<Input placeholder="e.g., CEO, Director" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<FormField
							control={form.control}
							name="authorizedRepresentative.email"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Email Address</FormLabel>
									<FormControl>
										<Input placeholder="email@example.com" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="authorizedRepresentative.phone"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Phone Number</FormLabel>
									<FormControl>
										<Input placeholder="+1 (555) 123-4567" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
				</div>
			</div>

			<div className="flex justify-between mt-6">
				<Button type="button" variant="outline" onClick={handlePreviousStep}>
					Previous Step
				</Button>
				<Button type="button" onClick={handleNextStep}>
					Next Step
				</Button>
			</div>
		</div>
	);
}
