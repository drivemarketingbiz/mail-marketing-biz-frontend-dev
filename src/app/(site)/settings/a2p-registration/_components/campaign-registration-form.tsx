"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	campaignRegistrationSchema,
	CampaignRegistrationFormValues,
} from "./schema";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { InfoCircledIcon } from "@radix-ui/react-icons";

interface CampaignRegistrationFormProps {
	defaultValues?: CampaignRegistrationFormValues;
	onSubmit: (data: CampaignRegistrationFormValues) => void;
	onBack: () => void;
	isLoading: boolean;
	brandName?: string;
}

export function CampaignRegistrationForm({
	defaultValues,
	onSubmit,
	onBack,
	isLoading,
	brandName,
}: CampaignRegistrationFormProps) {
	const form = useForm<CampaignRegistrationFormValues>({
		resolver: zodResolver(campaignRegistrationSchema),
		values: defaultValues || {
			campaignUseCase: "",
			campaignDescription: "",
			sampleMessage1: "",
			sampleMessage2: "",
			sampleMessage3: "",
			sampleMessage4: "",
			sampleMessage5: "",
			includeEmbeddedLinks: false,
			includePhoneNumbers: false,
			includeDirectLending: false,
			includeAgeGatedContent: false,
			optInMethod: "",
			optInKeywords: "",
			optInMessage: "",
		},
	});

	const campaignUseCases = [
		"Account notifications",
		"Marketing",
		"Mixed",
		"Authentication",
		"Customer care",
		"Delivery notifications",
		"Fraud alerts",
		"Polling and voting",
		"Public service announcement",
		"Security alerts",
	];

	return (
		<Card>
			<CardHeader>
				<CardTitle>Create new A2P Campaign</CardTitle>
				<CardDescription>
					A Campaign represents your messaging use case with Twilio, for
					example, sending account notifications or conducting marketing. Every
					campaign is connected to a registered Messaging Service. Once
					successfully registered, you will be able to associate your 10DLC
					numbers with the connected Messaging Service to avail A2P Messaging
					benefits and avoid any carrier penalties for unregistered messaging.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
						<div className="space-y-4">
							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">A2P Brand</h3>
								</div>
								<div className="bg-muted/50 p-3 rounded-md flex items-center justify-between">
									<span>{brandName}</span>
									<div className="flex items-center">
										<span className="bg-muted rounded-full w-2 h-2 mr-2"></span>
										<svg
											width="16"
											height="16"
											viewBox="0 0 15 15"
											fill="none"
											xmlns="http://www.w3.org/2000/svg"
										>
											<path
												d="M7.5 2C4.46243 2 2 4.46243 2 7.5C2 10.5376 4.46243 13 7.5 13C10.5376 13 13 10.5376 13 7.5C13 4.46243 10.5376 2 7.5 2ZM1 7.5C1 3.91015 3.91015 1 7.5 1C11.0899 1 14 3.91015 14 7.5C14 11.0899 11.0899 14 7.5 14C3.91015 14 1 11.0899 1 7.5ZM7.5 4C7.77614 4 8 4.22386 8 4.5V7H10.5C10.7761 7 11 7.22386 11 7.5C11 7.77614 10.7761 8 10.5 8H7.5C7.22386 8 7 7.77614 7 7.5V4.5C7 4.22386 7.22386 4 7.5 4Z"
												fill="currentColor"
												fillRule="evenodd"
												clipRule="evenodd"
											></path>
										</svg>
									</div>
								</div>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">
										Available A2P Campaign use cases
									</h3>
								</div>
								<FormField
									control={form.control}
									name="campaignUseCase"
									render={({ field }) => (
										<FormItem>
											<Select
												onValueChange={field.onChange}
												defaultValue={field.value}
											>
												<FormControl>
													<SelectTrigger>
														<SelectValue placeholder="Select Campaign use case" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													{campaignUseCases.map((useCase) => (
														<SelectItem key={useCase} value={useCase}>
															{useCase}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
											<FormMessage />
										</FormItem>
									)}
								/>
								<div className="mt-2">
									<Button
										variant="link"
										className="p-0 h-auto text-xs text-blue-600"
										type="button"
									>
										Learn more
									</Button>
								</div>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">Messaging Service</h3>
								</div>
								<div className="space-y-2">
									<p className="text-sm text-muted-foreground">
										Campaign will be linked to selected Messaging Service. 10DLC
										Phone numbers can be added to the Messaging Service after
										Campaign has been created.
									</p>
									<div className="space-y-2">
										<div className="flex items-center space-x-2">
											<Checkbox id="create-new" checked={true} />
											<label
												htmlFor="create-new"
												className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
											>
												Create new Messaging Service
											</label>
										</div>
										<p className="text-xs text-muted-foreground ml-6">
											Messaging Service will be created automatically with
											Campaign registration
										</p>
									</div>
									<div className="flex items-center space-x-2">
										<Checkbox id="select-existing" />
										<label
											htmlFor="select-existing"
											className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
										>
											Select existing Messaging Service
										</label>
									</div>
								</div>
							</div>

							<div className="bg-blue-50 border border-blue-200 p-4 rounded-md flex items-start space-x-2">
								<InfoCircledIcon className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
								<div className="space-y-1">
									<p className="text-sm text-blue-700">
										Please do not include any{" "}
										<a href="#" className="text-blue-600 underline">
											Personal Identifiable Information (PII)
										</a>{" "}
										in Campaign registration fields
									</p>
									<p className="text-xs text-blue-600">
										Publicly available information like brand names and phone
										numbers is acceptable.{" "}
										<a href="#" className="underline">
											Learn more about best practices
										</a>
									</p>
								</div>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">Campaign description</h3>
								</div>
								<FormField
									control={form.control}
									name="campaignDescription"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<Textarea
													placeholder="Example: This campaign sends one-time passcodes to the end users when they try to log into our company's website."
													className="resize-none h-24"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												Describe what you will be using this campaign for:{" "}
												<a href="#" className="text-blue-600">
													Learn more
												</a>
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">Sample message #1</h3>
								</div>
								<FormField
									control={form.control}
									name="sampleMessage1"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<Textarea
													placeholder="Example: Your one-time passcode is 123456."
													className="resize-none h-24"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												Provide an example of a message that you will be sending
												with this campaign. This message sample will be used by
												carriers to help identify your traffic.{" "}
												<a href="#" className="text-blue-600">
													Learn more
												</a>
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">Sample message #2</h3>
								</div>
								<FormField
									control={form.control}
									name="sampleMessage2"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<Textarea
													placeholder="Example: Your one-time passcode is 123456."
													className="resize-none h-24"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												Provide an example of a message that you will be sending
												with this campaign. This message sample will be used by
												carriers to help identify your traffic.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">Sample message #3</h3>
								</div>
								<FormField
									control={form.control}
									name="sampleMessage3"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<Textarea
													placeholder="Example: Your one-time passcode is 123456."
													className="resize-none h-24"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												Provide an example of a message that you will be sending
												with this campaign. This message sample will be used by
												carriers to help identify your traffic.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">Sample message #4</h3>
								</div>
								<FormField
									control={form.control}
									name="sampleMessage4"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<Textarea
													placeholder="Example: Your one-time passcode is 123456."
													className="resize-none h-24"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												Provide an example of a message that you will be sending
												with this campaign. This message sample will be used by
												carriers to help identify your traffic.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">Sample message #5</h3>
								</div>
								<FormField
									control={form.control}
									name="sampleMessage5"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<Textarea
													placeholder="Example: Your one-time passcode is 123456."
													className="resize-none h-24"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												Provide an example of a message that you will be sending
												with this campaign. This message sample will be used by
												carriers to help identify your traffic.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">Message contents</h3>
								</div>
								<div className="space-y-3">
									<FormField
										control={form.control}
										name="includeEmbeddedLinks"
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
														Messages will include embedded links.
													</FormLabel>
												</div>
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="includePhoneNumbers"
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
														Messages will include phone numbers.
													</FormLabel>
												</div>
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="includeDirectLending"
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
														Messages include content related to direct lending
														or other loan arrangement.
													</FormLabel>
												</div>
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="includeAgeGatedContent"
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
														Messages include age-gated content as defined by{" "}
														<a href="#" className="text-blue-600 underline">
															Carrier and CTIA guidelines
														</a>
													</FormLabel>
												</div>
											</FormItem>
										)}
									/>
								</div>
							</div>

							<div className="bg-blue-50 border border-blue-200 p-4 rounded-md flex items-start space-x-2">
								<InfoCircledIcon className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
								<div>
									<p className="text-sm font-medium text-blue-700">
										Did you know?
									</p>
									<p className="text-sm text-blue-700">
										Most Campaigns that fail or are rejected are due to
										incorrect information being submitted in the "How do
										end-users consent to receive messages?" section below.{" "}
										<a href="#" className="text-blue-600 underline">
											Learn more
										</a>
									</p>
								</div>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">
										How do end-users consent to receive messages? (40-2048
										characters)
									</h3>
								</div>
								<FormField
									control={form.control}
									name="optInMethod"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<Textarea
													placeholder="Example: End users opt in by visiting domain.example.com and adding their phone number. They then check a box agreeing to receive text messages from Example Brand. Opt in occurs after end users create an account, see screenshot of opt-in at domain.example.com/consent. Additionally, end users can also opt in by texting START to (XXX) XXX-XXXX."
													className="resize-none h-32"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												This field should describe how end users opt-in to the
												campaign, thereby giving consent to the sender to
												receive their messages. If multiple opt-in methods can
												be used for the same campaign, they must all be listed.{" "}
												<a href="#" className="text-blue-600">
													Learn more
												</a>
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">
										Opt-In Keywords (max 255 characters)
									</h3>
								</div>
								<FormField
									control={form.control}
									name="optInKeywords"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<Input
													placeholder="Example: Subscribe, Start"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												If end users can text in a keyword (for example,
												"Subscribe") to start receiving messages from your
												campaign, those keywords must be provided. If you do not
												support opt-in via text, please leave this blank.{" "}
												<a href="#" className="text-blue-600">
													Learn more
												</a>
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div>
								<div className="flex items-center mb-2">
									<h3 className="text-sm font-medium">
										Opt-In Message (20-320 characters)
									</h3>
								</div>
								<FormField
									control={form.control}
									name="optInMessage"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<Textarea
													placeholder="Example: Acme Corporation: You are now opted-in. For help, reply HELP. To opt-out, reply STOP"
													className="resize-none h-24"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												If end users can text in a keyword to start receiving
												messages from your campaign, the auto-reply messages
												sent to the end users must be provided. The opt-in
												response should include the Brand name, confirmation of
												opt-in enrollment to a recurring message campaign, how
												to get help, and clear description of how to opt-out. If
												you do not support opt-in via text, please leave this
												blank.{" "}
												<a href="#" className="text-blue-600">
													Learn more
												</a>
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
						</div>

						<div className="flex justify-between">
							<Button type="button" variant="outline" onClick={onBack}>
								Cancel
							</Button>
							<Button type="submit" disabled={isLoading}>
								{isLoading ? "Creating..." : "Create"}
							</Button>
						</div>
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}
