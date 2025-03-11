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
	Info,
	HelpCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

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
	const [showSampleMessages, setShowSampleMessages] = useState(true);

	// Sample message examples based on use case
	const getSampleMessageExamples = () => {
		const useCase = form.watch("campaignUseCase");

		if (useCase === "Transactional") {
			return [
				"Your appointment with [Company] is confirmed for [Date] at [Time]. Reply Y to confirm or N to reschedule.",
				"Your order #12345 has been shipped and will arrive on June 15. Track your package: https://example.com/track",
				"Your account password was reset. If you didn't request this change, please contact support at (555) 123-4567.",
			];
		} else if (useCase === "Marketing") {
			return [
				"[Company] Summer Sale! 25% off all products this weekend only. Shop now: https://example.com/sale",
				"You're invited to our exclusive customer event on July 10th. RSVP by replying YES to this message.",
				"New product alert! Our latest [Product] is now available. Be the first to try it: https://example.com/new",
			];
		} else {
			return [
				"Thank you for your purchase! Use code THANKS10 for 10% off your next order at https://example.com",
				"Your appointment is confirmed for tomorrow at 2 PM. Reply Y to confirm or N to reschedule.",
				"[Company] Newsletter: Check out our latest blog post on industry trends: https://example.com/blog",
			];
		}
	};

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
					service. This information is required for A2P 10DLC registration.
				</p>
			</div>

			<div className="bg-card rounded-lg p-5 border shadow-sm">
				<div className="flex items-start gap-3 mb-5">
					<div className="bg-primary/10 p-2 rounded-full mt-0.5">
						<Building2 className="h-5 w-5 text-primary" />
					</div>
					<div className="flex-1">
						<div className="flex items-center gap-2">
							<h3 className="text-base font-medium">Company & Brand Details</h3>
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Info className="h-4 w-4 text-muted-foreground cursor-help" />
									</TooltipTrigger>
									<TooltipContent className="max-w-80">
										These details help categorize your business for A2P 10DLC
										registration purposes.
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</div>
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
								<div className="flex items-center gap-2">
									<FormLabel>Company Type</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												Select the option that best describes your company's
												ownership structure
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<Select
									onValueChange={(value) => {
										field.onChange(value);
										// Trigger validation after selection
										form.trigger("companyType");
									}}
									value={field.value}
									defaultValue={field.value}
								>
									<FormControl>
										<SelectTrigger>
											<SelectValue placeholder="Select company type" />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										<SelectItem value="Private">Private Company</SelectItem>
										<SelectItem value="Public">
											Public Company (Publicly Traded)
										</SelectItem>
										<SelectItem value="Non-Profit">
											Non-Profit Organization
										</SelectItem>
										<SelectItem value="Government">
											Government Entity
										</SelectItem>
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
								<div className="flex items-center gap-2">
									<FormLabel>Brand Type</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												Select the primary audience for your messaging campaigns
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<Select
									onValueChange={(value) => {
										field.onChange(value);
										// Trigger validation after selection
										form.trigger("brandType");
									}}
									value={field.value}
									defaultValue={field.value || "Consumer"}
								>
									<FormControl>
										<SelectTrigger>
											<SelectValue placeholder="Select brand type" />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										<SelectItem value="Consumer">
											Consumer (B2C) - Messaging to individual consumers
										</SelectItem>
										<SelectItem value="Business">
											Business (B2B) - Messaging to other businesses
										</SelectItem>
										<SelectItem value="Mixed">
											Mixed (B2B & B2C) - Messaging to both businesses and
											consumers
										</SelectItem>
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
					<div className="flex-1">
						<div className="flex items-center gap-2">
							<h3 className="text-base font-medium">Messaging Campaign</h3>
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Info className="h-4 w-4 text-muted-foreground cursor-help" />
									</TooltipTrigger>
									<TooltipContent className="max-w-80">
										Provide accurate information about how you plan to use SMS
										messaging. This helps ensure your messages comply with
										industry regulations.
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</div>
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
									<div className="flex items-center gap-2">
										<FormLabel>Campaign Use Case</FormLabel>
										<TooltipProvider>
											<Tooltip>
												<TooltipTrigger asChild>
													<Info className="h-4 w-4 text-muted-foreground cursor-help" />
												</TooltipTrigger>
												<TooltipContent>
													Select the primary purpose of your messaging campaigns
												</TooltipContent>
											</Tooltip>
										</TooltipProvider>
									</div>
									<Select
										onValueChange={(value) => {
											field.onChange(value);
											// Trigger validation after selection
											form.trigger("campaignUseCase");
											// Reset sample messages when use case changes
											if (showSampleMessages) {
												const examples = getSampleMessageExamples();
												examples.forEach((example, index) => {
													form.setValue(`sampleMessages.${index}`, "");
												});
											}
										}}
										value={field.value}
										defaultValue={field.value || "Transactional"}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select use case" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="Transactional">
												Transactional (Account alerts, confirmations, etc.)
											</SelectItem>
											<SelectItem value="Marketing">
												Marketing (Promotions, offers, campaigns)
											</SelectItem>
											<SelectItem value="Mixed">
												Mixed (Both transactional and marketing)
											</SelectItem>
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
										onValueChange={(value) => {
											field.onChange(value);
											// Trigger validation after selection
											form.trigger("messagingService");
										}}
										value={field.value}
										defaultValue={field.value || "Twilio"}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select messaging service" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="Twilio">Twilio</SelectItem>
										</SelectContent>
									</Select>
									<FormDescription className="text-xs">
										Currently, only Twilio is supported for A2P 10DLC
										registration
									</FormDescription>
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
								<div className="flex items-center gap-2">
									<FormLabel>Campaign Description</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent className="max-w-80">
												Provide a detailed description of your messaging
												campaign, including its purpose, frequency, and target
												audience.
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<FormControl>
									<Textarea
										placeholder="Describe your messaging campaign in detail"
										className="min-h-24 resize-none"
										{...field}
									/>
								</FormControl>
								<FormDescription>
									Provide a clear description of how you plan to use SMS
									messaging (minimum 20 characters)
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-2">
								<FormLabel>Sample Messages</FormLabel>
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<Info className="h-4 w-4 text-muted-foreground cursor-help" />
										</TooltipTrigger>
										<TooltipContent className="max-w-80">
											Provide three sample messages that represent the types of
											messages you'll be sending. These should be realistic
											examples.
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>
							</div>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => {
									setShowSampleMessages(!showSampleMessages);
									if (!showSampleMessages) {
										// If showing examples, populate with examples
										const examples = getSampleMessageExamples();
										examples.forEach((example, index) => {
											form.setValue(`sampleMessages.${index}`, "");
										});
									}
								}}
								className="text-xs h-8 gap-1"
							>
								<HelpCircle className="h-3 w-3" />
								{showSampleMessages ? "Hide Examples" : "Show Examples"}
							</Button>
						</div>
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
											{showSampleMessages && (
												<div className="mt-1 text-xs text-muted-foreground">
													<p className="font-medium mb-1">Example:</p>
													<div className="bg-muted/50 p-2 rounded-md">
														{getSampleMessageExamples()[index]}
													</div>
												</div>
											)}
											<FormMessage />
										</FormItem>
									)}
								/>
							))}
						</div>
					</div>

					<div className="space-y-4 pt-2">
						<FormLabel>Message Content Types</FormLabel>
						<FormDescription>
							Select all that apply to your messages
						</FormDescription>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
											<div className="flex items-center gap-1.5">
												<FormLabel className="font-medium cursor-pointer">
													URLs/Links
												</FormLabel>
												<Link className="h-3.5 w-3.5 text-muted-foreground" />
											</div>
											<FormDescription className="text-xs">
												Messages will include URLs or links to websites
											</FormDescription>
										</div>
									</FormItem>
								)}
							/>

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
											<div className="flex items-center gap-1.5">
												<FormLabel className="font-medium cursor-pointer">
													Phone Numbers
												</FormLabel>
												<PhoneIcon className="h-3.5 w-3.5 text-muted-foreground" />
											</div>
											<FormDescription className="text-xs">
												Messages will include phone numbers
											</FormDescription>
										</div>
									</FormItem>
								)}
							/>
						</div>
					</div>

					<FormField
						control={form.control}
						name="endUserConsent"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-2">
									<FormLabel>End User Consent Process</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent className="max-w-80">
												Describe how you obtain consent from users before
												sending them messages. This is a regulatory requirement.
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<FormControl>
									<Textarea
										placeholder="Describe how you obtain consent from users"
										className="min-h-20 resize-none"
										{...field}
									/>
								</FormControl>
								<FormDescription>
									Example: "Users opt-in by checking a box during account
									creation" or "Users text a keyword to our number to subscribe"
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="optInMessage"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-2">
									<FormLabel>Opt-In Confirmation Message</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent className="max-w-80">
												This is the message users receive when they first opt-in
												to your SMS communications.
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<FormControl>
									<Textarea
										placeholder="Enter the message users receive when they opt-in"
										className="min-h-20 resize-none"
										{...field}
									/>
								</FormControl>
								<FormDescription>
									Example: "You've subscribed to [Company] alerts. Msg&data
									rates may apply. 4 msgs/month. Reply STOP to cancel, HELP for
									help."
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</div>

			<div className="flex justify-between pt-4">
				<Button
					type="button"
					onClick={handlePreviousStep}
					variant="outline"
					size="lg"
					className="gap-2 px-6"
				>
					<ArrowLeft className="h-4 w-4" />
					Back
				</Button>
				<div className="text-sm text-muted-foreground self-center">
					Step 3 of 3: Campaign Information
				</div>
				<Button
					type="submit"
					disabled={isSubmitting}
					size="lg"
					className="gap-2 px-6"
				>
					{isSubmitting ? (
						<>
							<span className="animate-pulse">Submitting...</span>
						</>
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
