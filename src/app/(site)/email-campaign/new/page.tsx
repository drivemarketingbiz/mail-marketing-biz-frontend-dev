"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import Link from "next/link";
import { Email } from "@/interfaces/email";
import { ArrowRightIcon } from "lucide-react";
import { ScrapingJob } from "@/interfaces/job";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useToast } from "@/components/ui/use-toast";
import { Editor } from "@/components/editor";
import PageHeader from "@/components/pageheader";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const campaignFormSchema = z.object({
	name: z.string().min(2, "Campaign name must be at least 2 characters"),
	domain: z.string().min(1, "Please select a domain"),
	fromEmail: z.string().email("Invalid from email address"),
	toEmail: z
		.string()
		.min(1, "Please select a recipient list or enter an email"),
	replyToEmail: z.string().email("Invalid reply-to email address"),
	senderName: z.string().min(2, "Sender name must be at least 2 characters"),
	subject: z.string().min(1, "Subject is required"),
	body: z.string().min(10, "Body must be at least 10 characters"),
	scheduleDate: z.date({
		required_error: "Please select a date",
	}),
});

export default function NewCampaignPage() {
	const router = useRouter();
	const form = useForm<z.infer<typeof campaignFormSchema>>({
		resolver: zodResolver(campaignFormSchema),
		defaultValues: {
			name: "",
			domain: "",
			fromEmail: "",
			toEmail: "",
			replyToEmail: "",
			senderName: "",
			subject: "",
			body: "",
		},
	});

	const selectedDomain = form.watch("domain");

	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const { mutate: createCampaign, isPending: isCreatingCampaign } =
		useApiMutation("/email-campaigns", "POST", {
			onSuccess: () => {
				toast({
					title: "Campaign created successfully",
					description: "The campaign has been scheduled successfully",
				});
				router.push("/email-campaign");
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const { data: emailConnections } = useApiQuery<Response<Email[]>>(
		["email-connections"],
		"/email-connections"
	);

	const { data: scrapingJobs } = useApiQuery<Response<ScrapingJob[]>>(
		["completed-scraping-jobs"],
		"/scraping-jobs?status=completed"
	);

	function onSubmit(values: z.infer<typeof campaignFormSchema>) {
		createCampaign({
			params: {},
			body: {
				name: values.name,
				domain: values.domain,
				fromEmail: values.fromEmail,
				replyToEmail: values.replyToEmail,
				senderName: values.senderName,
				subject: values.subject,
				body: values.body,
				scheduledFor: values.scheduleDate.toISOString(),
				scrapingJobId: values.toEmail,
			},
		});
	}

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<PageHeader
				title="Create New Campaign"
				description="Fill in the details below to create a new email campaign."
			/>

			<div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2">
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
							<Card className="p-6">
								<h3 className="text-lg font-semibold mb-4">Campaign Details</h3>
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
											name="domain"
											render={({ field }) => (
												<FormItem>
													<FormLabel>Domain</FormLabel>
													<FormControl>
														{emailConnections?.data &&
														emailConnections.data.length > 0 ? (
															<Select
																onValueChange={field.onChange}
																defaultValue={field.value}
																disabled={
																	!emailConnections.data.some(
																		(connection) => connection.isDomainVerified
																	)
																}
															>
																<FormControl>
																	<SelectTrigger>
																		<SelectValue placeholder="Select a domain" />
																	</SelectTrigger>
																</FormControl>
																<SelectContent>
																	{emailConnections.data
																		.filter(
																			(connection) =>
																				connection.isDomainVerified
																		)
																		.map((connection) => (
																			<SelectItem
																				key={connection.id}
																				value={connection.domainName}
																			>
																				{connection.domainName}
																			</SelectItem>
																		))}
																</SelectContent>
															</Select>
														) : (
															<div className="space-y-2">
																<Input
																	placeholder="example.com"
																	{...field}
																	disabled
																/>
																<Link
																	href="/connect-email"
																	className="text-sm text-primary hover:underline flex items-center gap-2"
																>
																	Connect an email server to use domains
																	<ArrowRightIcon className="h-4 w-4" />
																</Link>
															</div>
														)}
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name="fromEmail"
											render={({ field }) => (
												<FormItem>
													<FormLabel>From Email</FormLabel>
													<FormControl>
														{emailConnections?.data &&
														emailConnections.data.length > 0 ? (
															<Select
																onValueChange={field.onChange}
																defaultValue={field.value}
																disabled={!selectedDomain}
															>
																<FormControl>
																	<SelectTrigger>
																		<SelectValue
																			placeholder={
																				selectedDomain
																					? "Select sender email"
																					: "Select a domain first"
																			}
																		/>
																	</SelectTrigger>
																</FormControl>
																<SelectContent>
																	{emailConnections.data
																		.filter(
																			(connection) =>
																				connection.isDomainVerified &&
																				connection.domainName === selectedDomain
																		)
																		.map((connection) => (
																			<SelectItem
																				key={connection.senderEmail}
																				value={connection.senderEmail}
																			>
																				{connection.senderEmail}
																			</SelectItem>
																		))}
																</SelectContent>
															</Select>
														) : (
															<div className="space-y-2">
																<Input
																	placeholder="from@example.com"
																	{...field}
																	disabled
																/>
																<Link
																	href="/connect-email"
																	className="text-sm text-primary hover:underline flex items-center gap-2"
																>
																	Connect an email server first
																	<ArrowRightIcon className="h-4 w-4" />
																</Link>
															</div>
														)}
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
									</div>

									<div className="grid grid-cols-2 gap-4">
										<FormField
											control={form.control}
											name="senderName"
											render={({ field }) => (
												<FormItem>
													<FormLabel>Sender Name</FormLabel>
													<FormControl>
														<Input placeholder="John Doe" {...field} />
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
													<FormLabel>Reply-to Email</FormLabel>
													<FormControl>
														<Input placeholder="reply@example.com" {...field} />
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
									</div>
								</div>
							</Card>

							<Card className="p-6">
								<h3 className="text-lg font-semibold mb-4">Recipients</h3>
								<FormField
									control={form.control}
									name="toEmail"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Recipient List</FormLabel>
											<FormControl>
												{scrapingJobs?.data && scrapingJobs.data.length > 0 ? (
													<Select
														onValueChange={field.onChange}
														defaultValue={field.value}
													>
														<FormControl>
															<SelectTrigger>
																<SelectValue placeholder="Select recipient list" />
															</SelectTrigger>
														</FormControl>
														<SelectContent>
															{scrapingJobs.data.map((job) => (
																<SelectItem key={job.id} value={job.id}>
																	{job.type}: {job.searchQuery || job.username}{" "}
																	({job.emailsCollected} emails)
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												) : (
													<div className="space-y-2">
														<Input
															placeholder="to@example.com"
															{...field}
															disabled
														/>
														<Link
															href="/scraping"
															className="text-sm text-primary hover:underline flex items-center gap-2"
														>
															Create a scraping job first
															<ArrowRightIcon className="h-4 w-4" />
														</Link>
													</div>
												)}
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</Card>

							<Card className="p-6">
								<h3 className="text-lg font-semibold mb-4">Email Content</h3>
								<div className="space-y-4">
									<FormField
										control={form.control}
										name="subject"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Subject</FormLabel>
												<FormControl>
													<Input placeholder="Enter email subject" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="body"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Email Body</FormLabel>
												<FormControl>
													<Editor
														value={field.value}
														onChange={field.onChange}
														placeholder="Enter email content"
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
							</Card>

							<Card className="p-6">
								<h3 className="text-lg font-semibold mb-4">Schedule</h3>
								<FormField
									control={form.control}
									name="scheduleDate"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Schedule Date</FormLabel>
											<Popover>
												<PopoverTrigger asChild>
													<FormControl>
														<Button
															variant="outline"
															className={cn(
																"w-full pl-3 text-left font-normal",
																!field.value && "text-muted-foreground"
															)}
														>
															{field.value ? (
																format(field.value, "PPP")
															) : (
																<span>Pick a date</span>
															)}
															<CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
														</Button>
													</FormControl>
												</PopoverTrigger>
												<PopoverContent className="w-auto p-0" align="start">
													<Calendar
														mode="single"
														selected={field.value}
														onSelect={field.onChange}
														disabled={(date) =>
															date < new Date() || date < new Date("1900-01-01")
														}
													/>
												</PopoverContent>
											</Popover>
											<FormMessage />
										</FormItem>
									)}
								/>
							</Card>

							<div className="flex justify-end space-x-4 pb-6">
								<Button
									variant="outline"
									onClick={() => router.push("/email-campaign")}
								>
									Cancel
								</Button>
								<Button type="submit" loading={isCreatingCampaign}>
									Schedule Campaign
								</Button>
							</div>
						</form>
					</Form>
				</div>

				<div className="lg:col-span-1">
					<Card className="p-6 sticky top-6">
						<h3 className="text-lg font-semibold mb-4">Campaign Summary</h3>
						<div className="space-y-4">
							<div>
								<p className="text-sm text-muted-foreground">Campaign Name</p>
								<p className="font-medium">
									{form.watch("name") || "Untitled"}
								</p>
							</div>
							<Separator />
							<div>
								<p className="text-sm text-muted-foreground">From</p>
								<p className="font-medium">
									{form.watch("senderName")} {" <"}
									{form.watch("fromEmail")}
									{">"}
								</p>
							</div>
							<Separator />
							<div>
								<p className="text-sm text-muted-foreground">Schedule</p>
								<p className="font-medium">
									{form.watch("scheduleDate")
										? format(form.watch("scheduleDate"), "PPP")
										: "Not scheduled"}
								</p>
							</div>
						</div>
					</Card>
				</div>
			</div>
		</div>
	);
}
