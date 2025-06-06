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
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Email } from "@/interfaces/email";
import { TwilioCredentials } from "@/interfaces/twilio";
import { UseFormReturn } from "react-hook-form";
import Link from "next/link";
import { AlertTriangle, Settings, Plus } from "lucide-react";

interface CampaignSettingsProps {
	form: UseFormReturn<any>;
	emailConnections: Email[] | undefined;
	isLoadingEmailConnections: boolean;
	twilioNumber?: TwilioCredentials;
}

export function CampaignSettings({
	form,
	emailConnections,
	isLoadingEmailConnections,
	twilioNumber,
}: CampaignSettingsProps) {
	// Check if Twilio phone number is not active
	const isTwilioNumberInactive = twilioNumber && !twilioNumber.isActive;
	const smsOnly = form.watch("smsOnly");

	return (
		<Card className="p-6">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Campaign Settings</h3>
					<p className="text-sm text-muted-foreground">
						Configure sender and behavior settings
					</p>
				</div>
				<div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
					<Settings className="h-6 w-6 text-primary" />
				</div>
			</div>

			<div className="space-y-6">
				{/* Sender Emails */}
				<FormField
					control={form.control}
					name="fromEmails"
					render={({ field }) => (
						<FormItem>
							<div className="flex items-center justify-between">
								<FormLabel>Sender Emails</FormLabel>
								<Link href="/connect-email">
									<Button variant="outline" size="sm" className="h-8">
										<Plus className="h-4 w-4" />
										Connect Email
									</Button>
								</Link>
							</div>
							<FormControl>
								{isLoadingEmailConnections ? (
									<div className="space-y-2">
										<div className="w-full h-10 bg-gray-200 animate-pulse rounded-md" />
									</div>
								) : emailConnections && emailConnections.length > 0 ? (
									<div className="space-y-2">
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
																form.setValue("domain", connection.domainName);
															}
														} else {
															const newEmails = [...currentEmails];
															newEmails.splice(emailIndex, 1);
															field.onChange(newEmails);
														}
													}}
													className={cn(
														"relative p-3 rounded-lg border cursor-pointer transition-all duration-200",
														"hover:shadow-sm hover:border-primary/50",
														"flex items-center justify-between",
														field.value?.includes(connection.senderEmail)
															? "border-primary bg-primary/5"
															: "border-gray-200"
													)}
												>
													<div className="flex flex-col gap-1 flex-1 min-w-0">
														<div className="font-medium text-sm truncate">
															{connection.senderEmail}
														</div>
														<div className="text-xs text-muted-foreground">
															{connection.domainName}
														</div>
													</div>
													<div
														className={cn(
															"h-4 w-4 rounded-full border-2 flex items-center justify-center",
															field.value?.includes(connection.senderEmail)
																? "border-primary bg-primary"
																: "border-muted-foreground"
														)}
													>
														{field.value?.includes(connection.senderEmail) && (
															<svg
																xmlns="http://www.w3.org/2000/svg"
																viewBox="0 0 24 24"
																fill="none"
																stroke="currentColor"
																strokeWidth="3"
																strokeLinecap="round"
																strokeLinejoin="round"
																className="h-2.5 w-2.5 text-white"
															>
																<polyline points="20 6 9 17 4 12"></polyline>
															</svg>
														)}
													</div>
												</div>
											))}
									</div>
								) : (
									<div className="text-center p-4 border rounded-md">
										<p className="text-sm text-muted-foreground">
											No verified email connections found.{" "}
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

				{/* Reply To Email */}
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

				{/* Stop On Reply */}
				<FormField
					control={form.control}
					name="stopOnReply"
					render={({ field }) => (
						<FormItem className="flex items-center justify-between rounded-lg border p-4">
							<div className="space-y-0.5">
								<FormLabel className="text-sm font-medium">
									Stop if recipient replies
								</FormLabel>
								<div className="text-xs text-muted-foreground">
									Stop sending follow-up {smsOnly ? "messages" : "emails"} when
									recipient responds
								</div>
							</div>
							<FormControl>
								<Switch
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				{/* SMS Only */}
				<FormField
					control={form.control}
					name="smsOnly"
					render={({ field }) => (
						<FormItem className="flex items-center justify-between rounded-lg border p-4">
							<div className="space-y-0.5">
								<FormLabel className="text-sm font-medium">
									SMS Only Campaign
								</FormLabel>
								<div className="text-xs text-muted-foreground">
									Send only SMS messages (no emails)
									{isTwilioNumberInactive && (
										<div className="flex items-center gap-1 text-yellow-600 mt-1">
											<AlertTriangle className="h-3 w-3" />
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
		</Card>
	);
}
