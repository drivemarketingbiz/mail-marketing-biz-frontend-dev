"use client";

import { UseFormReturn } from "react-hook-form";
import * as z from "zod";
import { campaignFormSchema } from "./formSchema";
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
	Link,
	Phone as PhoneIcon,
	Info,
	HelpCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface CampaignFormStepProps {
	form: UseFormReturn<z.infer<typeof campaignFormSchema>>;
	handlePreviousStep: () => void;
	isSubmitting: boolean;
}

export default function CampaignFormStep({
	form,
	handlePreviousStep,
	isSubmitting,
}: CampaignFormStepProps) {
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
											Transactional - Order confirmations, appointment
											reminders, etc.
										</SelectItem>
										<SelectItem value="Marketing">
											Marketing - Promotions, sales, new product announcements
										</SelectItem>
										<SelectItem value="Mixed">
											Mixed - Both transactional and marketing messages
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
					<FormField
						control={form.control}
						name="messagingService"
						render={({ field }) => (
							<FormItem className="flex flex-col space-y-1.5">
								<div className="flex items-center gap-2">
									<FormLabel>Messaging Service</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												Select the service you'll use to send messages
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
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
										<SelectItem value="Other">Other</SelectItem>
									</SelectContent>
								</Select>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="campaignDescription"
						render={({ field }) => (
							<FormItem>
								<div className="flex items-center gap-2">
									<FormLabel>Campaign Description</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												Provide a detailed description of your messaging
												campaign and its purpose
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<FormControl>
									<Textarea
										placeholder="Describe your messaging campaign in detail..."
										className="resize-none min-h-[100px]"
										{...field}
									/>
								</FormControl>
								<FormDescription>
									Explain how you'll use SMS messaging, the types of messages
									you'll send, and your target audience.
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className="space-y-3">
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-2">
								<FormLabel>Sample Messages</FormLabel>
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<Info className="h-4 w-4 text-muted-foreground cursor-help" />
										</TooltipTrigger>
										<TooltipContent>
											Provide 3 examples of messages you plan to send
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>
							</div>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => setShowSampleMessages(!showSampleMessages)}
								className="text-xs"
							>
								{showSampleMessages ? "Hide" : "Show"} Examples
							</Button>
						</div>

						{showSampleMessages && (
							<div className="bg-muted/50 p-3 rounded-md mb-3 text-sm">
								<h4 className="font-medium mb-2">Example Messages:</h4>
								<ul className="space-y-2 list-disc list-inside">
									{getSampleMessageExamples().map((example, index) => (
										<li key={index} className="text-muted-foreground">
											{example}
										</li>
									))}
								</ul>
							</div>
						)}

						{[0, 1, 2].map((index) => (
							<FormField
								key={index}
								control={form.control}
								name={`sampleMessages.${index}`}
								render={({ field }) => (
									<FormItem>
										<FormControl>
											<div className="relative">
												<Textarea
													placeholder={`Sample message ${index + 1}...`}
													className="resize-none min-h-[80px] pl-10"
													{...field}
												/>
												<div className="absolute left-3 top-3">
													<Badge
														variant="outline"
														className="h-6 w-6 p-0 flex items-center justify-center"
													>
														{index + 1}
													</Badge>
												</div>
											</div>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						))}
					</div>

					<div className="space-y-4">
						<div className="flex items-center gap-2">
							<FormLabel>Message Contents</FormLabel>
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Info className="h-4 w-4 text-muted-foreground cursor-help" />
									</TooltipTrigger>
									<TooltipContent>
										Indicate what types of content your messages will include
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</div>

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
												<FormLabel>Includes Links</FormLabel>
												<Link className="h-3.5 w-3.5 text-muted-foreground" />
											</div>
											<FormDescription>
												Messages will contain URLs or hyperlinks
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
												<FormLabel>Includes Phone Numbers</FormLabel>
												<PhoneIcon className="h-3.5 w-3.5 text-muted-foreground" />
											</div>
											<FormDescription>
												Messages will contain phone numbers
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
						<HelpCircle className="h-5 w-5 text-primary" />
					</div>
					<div className="flex-1">
						<div className="flex items-center gap-2">
							<h3 className="text-base font-medium">Consent Information</h3>
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Info className="h-4 w-4 text-muted-foreground cursor-help" />
									</TooltipTrigger>
									<TooltipContent className="max-w-80">
										Explain how you obtain consent from users before sending
										them messages
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</div>
						<p className="text-sm text-muted-foreground">
							Information about how you obtain and manage user consent
						</p>
					</div>
				</div>

				<div className="space-y-6">
					<FormField
						control={form.control}
						name="endUserConsent"
						render={({ field }) => (
							<FormItem>
								<div className="flex items-center gap-2">
									<FormLabel>End User Consent Process</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												Describe how you obtain consent from users
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<FormControl>
									<Textarea
										placeholder="Describe how you obtain consent from users..."
										className="resize-none min-h-[100px]"
										{...field}
									/>
								</FormControl>
								<FormDescription>
									Explain your process for obtaining consent before sending
									messages (e.g., website forms, verbal consent, etc.)
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="optInMessage"
						render={({ field }) => (
							<FormItem>
								<div className="flex items-center gap-2">
									<FormLabel>Opt-In Message</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												Provide the message users receive when they opt in
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<FormControl>
									<Textarea
										placeholder="Enter your opt-in confirmation message..."
										className="resize-none min-h-[100px]"
										{...field}
									/>
								</FormControl>
								<FormDescription>
									The message users receive when they opt in to your SMS
									communications
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</div>

			<div className="flex justify-between pt-2">
				<Button
					type="button"
					variant="outline"
					onClick={handlePreviousStep}
					disabled={isSubmitting}
				>
					Cancel
				</Button>
				<Button type="submit" disabled={isSubmitting}>
					{isSubmitting ? "Submitting..." : "Submit Campaign Registration"}
				</Button>
			</div>
		</motion.div>
	);
}
