import { Card } from "@/components/ui/card";
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Email } from "@/interfaces/email";
import { TwilioCredentials } from "@/interfaces/twilio";
import { MdOutlineCampaign } from "react-icons/md";
import { UseFormReturn } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

interface CampaignDetailsProps {
	form: UseFormReturn<any>;
	emailConnections: Email[] | undefined;
	isLoadingEmailConnections: boolean;
	campaignFormSchema: z.ZodType<any, any>;
	twilioNumber?: TwilioCredentials;
}

export function CampaignDetails({
	form,
	emailConnections,
	isLoadingEmailConnections,
	campaignFormSchema,
	twilioNumber,
}: CampaignDetailsProps) {
	// Check if Twilio phone number is not active
	const isTwilioNumberInactive = twilioNumber && !twilioNumber.isActive;

	return (
		<Card className="p-6">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Campaign Details</h3>
					<p className="text-sm text-muted-foreground">
						Set up your campaign basics
					</p>
				</div>
				<div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
					<MdOutlineCampaign className="h-6 w-6 text-primary" />
				</div>
			</div>

			<div className="space-y-4">
				<FormField
					control={form.control}
					name="name"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Campaign Name</FormLabel>
							<FormControl>
								<Input placeholder="Enter campaign name" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<div className="grid grid-cols-2 gap-4">
					<FormField
						control={form.control}
						name="fromEmails"
						render={({ field }) => (
							<FormItem className="col-span-2">
								<FormLabel>Select Sender Emails</FormLabel>
								<FormControl>
									{isLoadingEmailConnections ? (
										<div className="space-y-2">
											<div className="w-full h-10 bg-gray-200 animate-pulse rounded-md" />
										</div>
									) : emailConnections && emailConnections.length > 0 ? (
										<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
											{emailConnections
												.filter((connection) => connection.isDomainVerified)
												.map((connection) => (
													<div
														key={connection.id}
														onClick={() => {
															const currentEmails = field.value || [];
															const emailIndex = currentEmails.indexOf(
																connection.senderEmail
															);

															if (emailIndex === -1) {
																field.onChange([
																	...currentEmails,
																	connection.senderEmail,
																]);
																// Set the domain when first email is selected
																if (currentEmails.length === 0) {
																	form.setValue(
																		"domain",
																		connection.domainName
																	);
																}
															} else {
																const newEmails = [...currentEmails];
																newEmails.splice(emailIndex, 1);
																field.onChange(newEmails);
															}
														}}
														className={cn(
															"relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200",
															"hover:shadow-md hover:border-primary/50",
															"group flex flex-col gap-2",
															field.value?.includes(connection.senderEmail)
																? "border-primary bg-primary/5"
																: "border-gray-200"
														)}
													>
														<div
															className={cn(
																"absolute top-4 right-4 h-5 w-5 rounded-full border-2",
																"flex items-center justify-center transition-colors duration-200",
																field.value?.includes(connection.senderEmail)
																	? "border-primary bg-primary"
																	: "border-muted-foreground"
															)}
														>
															{field.value?.includes(
																connection.senderEmail
															) && (
																<svg
																	xmlns="http://www.w3.org/2000/svg"
																	viewBox="0 0 24 24"
																	fill="none"
																	stroke="currentColor"
																	strokeWidth="3"
																	strokeLinecap="round"
																	strokeLinejoin="round"
																	className="h-3 w-3 text-white"
																>
																	<polyline points="20 6 9 17 4 12"></polyline>
																</svg>
															)}
														</div>
														<div className="font-medium">
															{connection.senderEmail}
														</div>
														<div className="text-sm text-muted-foreground">
															Domain: {connection.domainName}
														</div>
													</div>
												))}
										</div>
									) : (
										<div className="text-center p-4 border rounded-md">
											<p className="text-muted-foreground">
												No verified email connections found. Please connect and
												verify your email domain first.{" "}
												<Link href="/connect-email" className="text-blue-500">
													Connect Email
												</Link>
											</p>
										</div>
									)}
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="senderName"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Sender Name</FormLabel>
								<FormControl>
									<Input placeholder="Enter sender name" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="replyToEmail"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Reply-To Email</FormLabel>
								<FormControl>
									<Input
										type="email"
										placeholder="Enter reply-to email"
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="smsOnly"
						render={({ field }) => (
							<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
								<div className="space-y-0.5">
									<FormLabel className="text-base">SMS Only Campaign</FormLabel>
									<FormMessage />
									<div className="text-sm text-muted-foreground">
										Send only SMS messages (no emails)
										{isTwilioNumberInactive && (
											<div className="flex items-center gap-1 text-yellow-600 mt-1">
												<AlertTriangle className="h-3.5 w-3.5" />
												<span>
													Unavailable -{" "}
													<a href="/settings?tab=sms" className="underline">
														Twilio number not active
													</a>
												</span>
											</div>
										)}
									</div>
								</div>
								<FormControl>
									<Switch
										checked={field.value}
										onCheckedChange={(checked) => {
											if (isTwilioNumberInactive && checked) {
												// Do not allow enabling SMS Only if Twilio number is inactive
												return;
											}
											field.onChange(checked);
										}}
										disabled={isTwilioNumberInactive}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				</div>
			</div>
		</Card>
	);
}
