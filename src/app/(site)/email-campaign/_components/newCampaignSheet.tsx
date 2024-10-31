"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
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
import { Textarea } from "@/components/ui/textarea";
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

interface NewCampaignSheetProps {
	isOpen: boolean;
	onClose: () => void;
}

export default function NewCampaignSheet({
	isOpen,
	onClose,
}: NewCampaignSheetProps) {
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

	// Add a watch for the domain field at the top of the component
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
				onClose();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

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

	// Add query for email connections
	const { data: emailConnections } = useApiQuery<Response<Email[]>>(
		["email-connections"],
		"/email-connections"
	);

	// Add query for completed scraping jobs
	const { data: scrapingJobs } = useApiQuery<Response<ScrapingJob[]>>(
		["completed-scraping-jobs"],
		"/scraping-jobs?status=completed"
	);

	return (
		<Sheet open={isOpen} onOpenChange={onClose}>
			<SheetContent className="sm:max-w-[800px] overflow-y-auto">
				<SheetHeader className="mb-6">
					<SheetTitle>Create New Campaign</SheetTitle>
					<SheetDescription>
						Fill in the details below to create a new email campaign.
					</SheetDescription>
				</SheetHeader>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
																(connection) => connection.isDomainVerified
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
																	connection.domainName === selectedDomain &&
																	connection.allowedEmails &&
																	connection.allowedEmails.length > 0
															)
															.map((connection) =>
																connection.allowedEmails?.map((email) => (
																	<SelectItem
																		key={`${connection.id}-${email}`}
																		value={email}
																	>
																		{email}
																	</SelectItem>
																))
															)}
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
								name="toEmail"
								render={({ field }) => (
									<FormItem>
										<FormLabel>To Email</FormLabel>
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
																{job.username} ({job.emailsCollected} emails)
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
						</div>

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
										<Textarea
											placeholder="Enter email content"
											className="min-h-[200px]"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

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
														"w-full pl-3 text-left font-normal rounded-md",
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

						<div className="flex justify-end space-x-4 pt-4">
							<Button variant="outline" onClick={onClose}>
								Cancel
							</Button>
							<Button type="submit" loading={isCreatingCampaign}>
								Schedule Campaign
							</Button>
						</div>
					</form>
				</Form>
			</SheetContent>
		</Sheet>
	);
}
