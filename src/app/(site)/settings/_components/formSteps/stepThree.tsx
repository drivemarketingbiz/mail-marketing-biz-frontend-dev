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
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	MessageSquare,
	Building2,
	CheckCircle2,
	Link,
	Phone as PhoneIcon,
	ArrowLeft,
	Send,
	AlertTriangle,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StepThreeProps {
	form: UseFormReturn<z.infer<typeof formSchema>>;
	handlePreviousStep: () => void;
	isSubmitting: boolean;
}

export default function StepThree({
	form,
	handlePreviousStep,
	isSubmitting,
}: StepThreeProps) {
	return (
		<motion.div
			className="space-y-8"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.4 }}
		>
			<div className="space-y-2">
				<h2 className="text-xl font-semibold">Campaign Information</h2>
				<p className="text-muted-foreground">
					Provide details about your messaging campaign and how you'll use the
					service.
				</p>
			</div>

			<div className="bg-card rounded-lg p-5 border shadow-sm">
				<div className="flex items-start gap-3 mb-5">
					<div className="bg-primary/10 p-2 rounded-full mt-0.5">
						<Building2 className="h-5 w-5 text-primary" />
					</div>
					<div>
						<h3 className="text-base font-medium">Company & Brand Details</h3>
						<p className="text-sm text-muted-foreground">
							Information about your company and brand type
						</p>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<FormField
						control={form.control}
						name="companyType"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<FormLabel>Company Type</FormLabel>
								<Select
									onValueChange={field.onChange}
									defaultValue={field.value}
								>
									<FormControl>
										<SelectTrigger className="w-full h-10">
											<SelectValue placeholder="Select company type" />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										<SelectItem value="Private">Private</SelectItem>
										<SelectItem value="Public">Public</SelectItem>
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
						name="brandType"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<FormLabel>Brand Type</FormLabel>
								<Select
									onValueChange={field.onChange}
									defaultValue={field.value}
								>
									<FormControl>
										<SelectTrigger className="w-full h-10">
											<SelectValue placeholder="Select brand type" />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										<SelectItem value="Consumer">Consumer</SelectItem>
										<SelectItem value="Business">Business</SelectItem>
										<SelectItem value="Mixed">Mixed</SelectItem>
									</SelectContent>
								</Select>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</div>

			<div className="bg-card rounded-lg p-5 border shadow-sm">
				<div className="flex items-start gap-3 mb-5">
					<div className="bg-primary/10 p-2 rounded-full mt-0.5">
						<MessageSquare className="h-5 w-5 text-primary" />
					</div>
					<div>
						<h3 className="text-base font-medium">Messaging Campaign</h3>
						<p className="text-sm text-muted-foreground">
							Details about your messaging campaign and content
						</p>
					</div>
				</div>

				<div className="space-y-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<FormField
							control={form.control}
							name="campaignUseCase"
							render={({ field }) => (
								<FormItem className="flex flex-col space-y-1.5">
									<FormLabel>Campaign Use Case</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger className="w-full h-10">
												<SelectValue placeholder="Select use case" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="Transactional">
												Transactional
											</SelectItem>
											<SelectItem value="Marketing">Marketing</SelectItem>
											<SelectItem value="Mixed">Mixed</SelectItem>
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="messagingService"
							render={({ field }) => (
								<FormItem className="flex flex-col space-y-1.5">
									<FormLabel>Messaging Service</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger className="w-full h-10">
												<SelectValue placeholder="Select messaging service" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="Twilio">Twilio</SelectItem>
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<FormField
						control={form.control}
						name="campaignDescription"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<FormLabel>Campaign Description</FormLabel>
								<FormControl>
									<Textarea
										placeholder="Describe your messaging campaign in detail"
										className="min-h-24 resize-none"
										{...field}
									/>
								</FormControl>
								<FormDescription>
									Provide a clear description of how you plan to use SMS
									messaging
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className="space-y-4">
						<FormLabel>Sample Messages</FormLabel>
						<FormDescription>
							Provide three sample messages that represent your typical content
						</FormDescription>

						<div className="space-y-4">
							{[0, 1, 2].map((index) => (
								<FormField
									key={index}
									control={form.control}
									name={`sampleMessages.${index}` as any}
									render={({ field }) => (
										<FormItem className="flex flex-col space-y-1.5">
											<div className="flex items-center gap-2">
												<div className="bg-primary/5 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium text-primary">
													{index + 1}
												</div>
												<FormLabel className="text-sm font-normal">
													Sample Message {index + 1}
												</FormLabel>
											</div>
											<FormControl>
												<Textarea
													placeholder={`Enter sample message ${index + 1}`}
													className="resize-none"
													{...field}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							))}
						</div>
					</div>

					<div className="space-y-4 bg-muted/30 p-4 rounded-lg">
						<FormLabel>Message Content Includes</FormLabel>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<FormField
								control={form.control}
								name="messageContents.includesPhoneNumbers"
								render={({ field }) => (
									<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
										<FormControl>
											<Checkbox
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
										</FormControl>
										<div className="space-y-1 leading-none">
											<div className="flex items-center">
												<FormLabel className="font-medium cursor-pointer">
													Phone Numbers
												</FormLabel>
												<PhoneIcon className="h-3.5 w-3.5 ml-1.5 text-muted-foreground" />
											</div>
											<FormDescription className="text-xs">
												Messages will include phone numbers
											</FormDescription>
										</div>
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="messageContents.includesLinks"
								render={({ field }) => (
									<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
										<FormControl>
											<Checkbox
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
										</FormControl>
										<div className="space-y-1 leading-none">
											<div className="flex items-center">
												<FormLabel className="font-medium cursor-pointer">
													URLs/Links
												</FormLabel>
												<Link className="h-3.5 w-3.5 ml-1.5 text-muted-foreground" />
											</div>
											<FormDescription className="text-xs">
												Messages will include URLs or links
											</FormDescription>
										</div>
									</FormItem>
								)}
							/>
						</div>
					</div>
				</div>
			</div>

			<div className="bg-card rounded-lg p-5 border shadow-sm">
				<div className="flex items-start gap-3 mb-5">
					<div className="bg-primary/10 p-2 rounded-full mt-0.5">
						<CheckCircle2 className="h-5 w-5 text-primary" />
					</div>
					<div>
						<h3 className="text-base font-medium">Consent Information</h3>
						<p className="text-sm text-muted-foreground">
							How you obtain consent from users to send them messages
						</p>
					</div>
				</div>

				<div className="space-y-6">
					<FormField
						control={form.control}
						name="endUserConsent"
						render={({ field }) => (
							<FormItem className="space-y-3">
								<FormLabel>How do you obtain consent?</FormLabel>
								<FormControl>
									<RadioGroup
										onValueChange={field.onChange}
										defaultValue={field.value}
										className="flex flex-col space-y-3"
									>
										<FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
											<FormControl>
												<RadioGroupItem value="Website Opt-in" />
											</FormControl>
											<div className="space-y-1">
												<FormLabel className="font-medium cursor-pointer">
													Website Opt-in
												</FormLabel>
												<FormDescription className="text-xs">
													Users opt-in through a form on our website
												</FormDescription>
											</div>
										</FormItem>
										<FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
											<FormControl>
												<RadioGroupItem value="Keyword Opt-in" />
											</FormControl>
											<div className="space-y-1">
												<FormLabel className="font-medium cursor-pointer">
													Keyword Opt-in
												</FormLabel>
												<FormDescription className="text-xs">
													Users text a keyword to opt-in
												</FormDescription>
											</div>
										</FormItem>
										<FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
											<FormControl>
												<RadioGroupItem value="Verbal" />
											</FormControl>
											<div className="space-y-1">
												<FormLabel className="font-medium cursor-pointer">
													Verbal Consent
												</FormLabel>
												<FormDescription className="text-xs">
													Users provide verbal consent
												</FormDescription>
											</div>
										</FormItem>
										<FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
											<FormControl>
												<RadioGroupItem value="Written" />
											</FormControl>
											<div className="space-y-1">
												<FormLabel className="font-medium cursor-pointer">
													Written Consent
												</FormLabel>
												<FormDescription className="text-xs">
													Users provide written consent
												</FormDescription>
											</div>
										</FormItem>
									</RadioGroup>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="optInMessage"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<FormLabel>Opt-in Message</FormLabel>
								<FormControl>
									<Textarea
										placeholder="Enter the message users see when opting in"
										className="resize-none"
										{...field}
									/>
								</FormControl>
								<FormDescription>
									The exact text users see when they opt-in to receive messages
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</div>

			<div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
				<AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
				<div className="space-y-1">
					<p className="text-sm font-medium text-amber-800">
						Important Registration Information
					</p>
					<p className="text-xs text-amber-700">
						By submitting this registration, you confirm that all information
						provided is accurate and complete. Inaccurate information may result
						in registration rejection or future compliance issues.
					</p>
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
					Back to Business Details
				</Button>
				<Button
					type="submit"
					size="lg"
					className="gap-2 px-6"
					disabled={isSubmitting}
				>
					{isSubmitting ? (
						<>Submitting Registration...</>
					) : (
						<>
							Submit Registration
							<Send className="h-4 w-4" />
						</>
					)}
				</Button>
			</div>
		</motion.div>
	);
}
