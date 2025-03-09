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
import { Checkbox } from "@/components/ui/checkbox";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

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
		<div className="space-y-6">
			<FormField
				control={form.control}
				name="companyType"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Company Type</FormLabel>
						<Select onValueChange={field.onChange} defaultValue={field.value}>
							<FormControl>
								<SelectTrigger>
									<SelectValue placeholder="Select company type" />
								</SelectTrigger>
							</FormControl>
							<SelectContent>
								<SelectItem value="forProfit">For Profit</SelectItem>
								<SelectItem value="nonProfit">Non-Profit</SelectItem>
								<SelectItem value="government">Government</SelectItem>
								<SelectItem value="publicCompany">Public Company</SelectItem>
								<SelectItem value="privateCompany">Private Company</SelectItem>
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
					<FormItem>
						<FormLabel>Brand Type</FormLabel>
						<Select onValueChange={field.onChange} defaultValue={field.value}>
							<FormControl>
								<SelectTrigger>
									<SelectValue placeholder="Select brand type" />
								</SelectTrigger>
							</FormControl>
							<SelectContent>
								<SelectItem value="Consumer">Consumer</SelectItem>
								<SelectItem value="Business">Business</SelectItem>
								<SelectItem value="Government">Government</SelectItem>
								<SelectItem value="Non-Profit">Non-Profit</SelectItem>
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
					<FormItem>
						<FormLabel>Campaign Use Case</FormLabel>
						<Select onValueChange={field.onChange} defaultValue={field.value}>
							<FormControl>
								<SelectTrigger>
									<SelectValue placeholder="Select campaign use case" />
								</SelectTrigger>
							</FormControl>
							<SelectContent>
								<SelectItem value="Marketing">Marketing</SelectItem>
								<SelectItem value="Transactional">Transactional</SelectItem>
								<SelectItem value="Promotional">Promotional</SelectItem>
								<SelectItem value="Educational">Educational</SelectItem>
								<SelectItem value="Government">Government</SelectItem>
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
					<FormItem>
						<FormLabel>Messaging Service</FormLabel>
						<Select onValueChange={field.onChange} defaultValue={field.value}>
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
						<FormLabel>Campaign Description</FormLabel>
						<FormControl>
							<Textarea
								placeholder="Describe your messaging campaign"
								{...field}
								className="min-h-[100px]"
							/>
						</FormControl>
						<FormDescription>
							Provide a detailed description of your messaging campaign.
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>

			<div className="space-y-4">
				<FormLabel>Sample Messages</FormLabel>
				<FormDescription>
					Provide at least 3 sample messages that you plan to send.
				</FormDescription>

				{form.watch("sampleMessages").map((_, index) => (
					<FormField
						key={index}
						control={form.control}
						name={`sampleMessages.${index}`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>Sample Message {index + 1}</FormLabel>
								<FormControl>
									<Textarea
										placeholder={`Enter sample message ${index + 1}`}
										{...field}
										className="min-h-[80px]"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				))}
			</div>

			<div className="space-y-4">
				<FormLabel>Message Content</FormLabel>
				<FormDescription>
					Indicate if your messages will include the following:
				</FormDescription>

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
									<FormLabel>Includes Phone Numbers</FormLabel>
									<FormDescription>
										Messages will contain phone numbers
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
									<FormLabel>Includes Links</FormLabel>
									<FormDescription>
										Messages will contain URLs or links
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
					<FormItem>
						<FormLabel>How End User Consent is Obtained</FormLabel>
						<FormControl>
							<Textarea
								placeholder="Describe how you obtain user consent"
								className="min-h-[100px]"
								{...field}
							/>
						</FormControl>
						<FormDescription>
							Explain how users opt-in to receive messages from you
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
						<FormLabel>Opt-In Message</FormLabel>
						<FormControl>
							<Textarea
								placeholder="Enter your opt-in message"
								className="min-h-[100px]"
								{...field}
							/>
						</FormControl>
						<FormDescription>
							Message sent to users when they opt-in to receive messages
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>

			<Alert className="bg-amber-50 border-amber-200">
				<AlertCircle className="h-4 w-4 text-amber-600" />
				<AlertTitle className="text-amber-800">Before You Submit</AlertTitle>
				<AlertDescription className="text-amber-700">
					<p className="mb-2">
						Please review all information carefully before submitting.
						Registration approval typically takes 1-3 business days.
					</p>
					<p>All information must be accurate to avoid rejection.</p>
				</AlertDescription>
			</Alert>

			<div className="flex justify-between">
				<Button type="button" variant="outline" onClick={handlePreviousStep}>
					Previous Step
				</Button>
				<Button type="submit" disabled={isSubmitting}>
					Submit Registration
				</Button>
			</div>
		</div>
	);
}
