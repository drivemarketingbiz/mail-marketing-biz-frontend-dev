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
import { format, parse } from "date-fns";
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
import { Switch } from "@/components/ui/switch";
import { useState, useEffect } from "react";

const campaignFormSchema = z.object({
	name: z.string().min(2, "Campaign name must be at least 2 characters"),
	domain: z.string().min(1, "Please select a domain"),
	fromEmail: z.string().email("Invalid from email address"),
	toEmail: z
		.string()
		.min(1, "Please select a recipient list or enter an email"),
	replyToEmail: z.string().email("Invalid reply-to email address"),
	senderName: z.string().min(2, "Sender name must be at least 2 characters"),
	stopOnReply: z.boolean().default(true),
	scheduleDate: z.object({
		date: z.date({
			required_error: "Please select a date",
		}),
		time: z.string().min(1, "Please select a time"),
	}),
	steps: z
		.array(
			z.object({
				subject: z.string().min(1, "Subject is required"),
				body: z.string().min(10, "Body must be at least 10 characters"),
				waitDuration: z.number().min(0, "Wait duration must be 0 or greater"),
				order: z.number(),
			})
		)
		.min(1, "At least one email step is required"),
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
			stopOnReply: true,
			scheduleDate: {
				date: undefined,
				time: "",
			},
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

	const [steps, setSteps] = useState([
		{ id: "1", subject: "", body: "", waitDuration: 0, order: 0 },
	]);

	useEffect(() => {
		form.setValue("steps", steps);
	}, []);

	const addStep = () => {
		const newStep = {
			id: String(steps.length + 1),
			subject: "",
			body: "",
			waitDuration: 24,
			order: steps.length,
		};

		setSteps([...steps, newStep]);

		const currentSteps = form.getValues("steps") || [];
		form.setValue("steps", [...currentSteps, newStep]);
	};

	const removeStep = (stepId: string) => {
		if (steps.length > 1) {
			const newSteps = steps.filter((step) => step.id !== stepId);
			setSteps(newSteps);

			const updatedSteps = newSteps.map((step, index) => ({
				...step,
				order: index,
			}));
			form.setValue("steps", updatedSteps);
		}
	};

	useEffect(() => {
		const formSteps = form.getValues("steps");
		if (!formSteps || formSteps.length !== steps.length) {
			form.setValue("steps", steps);
		}
	}, [steps]);

	function onSubmit(values: z.infer<typeof campaignFormSchema>) {
		const scheduledDateTime = new Date(values.scheduleDate.date);
		const [hours, minutes] = values.scheduleDate.time.split(":");
		scheduledDateTime.setHours(parseInt(hours), parseInt(minutes));

		createCampaign({
			params: {},
			body: {
				name: values.name,
				domain: values.domain,
				fromEmail: values.fromEmail,
				replyToEmail: values.replyToEmail,
				senderName: values.senderName,
				stopOnReply: values.stopOnReply,
				scheduledFor: scheduledDateTime.toISOString(),
				scrapingJobId: values.toEmail,
				steps: values.steps,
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
								<div className="flex justify-between items-center mb-4">
									<h3 className="text-lg font-semibold">Sequence Settings</h3>
									<Button type="button" onClick={addStep} variant="outline">
										Add Email
									</Button>
								</div>

								<FormField
									control={form.control}
									name="stopOnReply"
									render={({ field }) => (
										<FormItem className="flex items-center space-x-2">
											<FormControl>
												<Switch
													checked={field.value}
													onCheckedChange={field.onChange}
												/>
											</FormControl>
											<FormLabel>Stop sequence if recipient replies</FormLabel>
										</FormItem>
									)}
								/>

								<div className="space-y-6 mt-6">
									{steps.map((step, index) => (
										<Card key={step.id} className="p-4">
											<div className="flex justify-between items-center mb-4">
												<h4 className="font-medium">Email {index + 1}</h4>
												{steps.length > 1 && (
													<Button
														type="button"
														variant="ghost"
														size="sm"
														onClick={() => removeStep(step.id)}
													>
														Remove
													</Button>
												)}
											</div>

											<div className="space-y-4">
												{index > 0 && (
													<FormField
														control={form.control}
														name={`steps.${index}.waitDuration`}
														render={({ field }) => (
															<FormItem>
																<FormLabel>Wait Duration (hours)</FormLabel>
																<FormControl>
																	<Input
																		type="number"
																		min="0"
																		placeholder="24"
																		{...field}
																		onChange={(e) => {
																			field.onChange(Number(e.target.value));
																			const newSteps = [...steps];
																			newSteps[index].waitDuration = Number(
																				e.target.value
																			);
																			setSteps(newSteps);
																		}}
																	/>
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>
												)}

												<FormField
													control={form.control}
													name={`steps.${index}.subject`}
													render={({ field }) => (
														<FormItem>
															<FormLabel>Subject</FormLabel>
															<FormControl>
																<Input
																	placeholder="Enter email subject"
																	{...field}
																	onChange={(e) => {
																		field.onChange(e);
																		const newSteps = [...steps];
																		newSteps[index].subject = e.target.value;
																		setSteps(newSteps);
																	}}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>

												<FormField
													control={form.control}
													name={`steps.${index}.body`}
													render={({ field }) => (
														<FormItem>
															<FormLabel>Email Body</FormLabel>
															<FormControl>
																<Editor
																	value={field.value}
																	onChange={(value) => {
																		field.onChange(value);
																		const newSteps = [...steps];
																		newSteps[index].body = value;
																		setSteps(newSteps);
																	}}
																	placeholder="Enter email content"
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
											</div>
										</Card>
									))}
								</div>
							</Card>

							<Card className="p-6">
								<h3 className="text-lg font-semibold mb-4">Schedule</h3>
								<div className="grid grid-cols-2 gap-4">
									<FormField
										control={form.control}
										name="scheduleDate.date"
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
																date < new Date() ||
																date < new Date("1900-01-01")
															}
														/>
													</PopoverContent>
												</Popover>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="scheduleDate.time"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Schedule Time</FormLabel>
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
																	format(
																		parse(field.value, "HH:mm", new Date()),
																		"hh:mm a"
																	)
																) : (
																	<span>Pick a time</span>
																)}
																<svg
																	className="ml-auto h-4 w-4 opacity-50"
																	width="15"
																	height="15"
																	viewBox="0 0 15 15"
																	fill="none"
																	xmlns="http://www.w3.org/2000/svg"
																>
																	<path
																		d="M7.5 0.875C3.84375 0.875 0.875 3.84375 0.875 7.5C0.875 11.1562 3.84375 14.125 7.5 14.125C11.1562 14.125 14.125 11.1562 14.125 7.5C14.125 3.84375 11.1562 0.875 7.5 0.875ZM7.5 12.875C4.53125 12.875 2.125 10.4688 2.125 7.5C2.125 4.53125 4.53125 2.125 7.5 2.125C10.4688 2.125 12.875 4.53125 12.875 7.5C12.875 10.4688 10.4688 12.875 7.5 12.875ZM9.875 7.5C9.875 7.84375 9.59375 8.125 9.25 8.125H7.5C7.15625 8.125 6.875 7.84375 6.875 7.5V4.75C6.875 4.40625 7.15625 4.125 7.5 4.125C7.84375 4.125 8.125 4.40625 8.125 4.75V6.875H9.25C9.59375 6.875 9.875 7.15625 9.875 7.5Z"
																		fill="currentColor"
																	/>
																</svg>
															</Button>
														</FormControl>
													</PopoverTrigger>
													<PopoverContent className="w-auto p-4" align="start">
														<div className="space-y-2">
															<div className="grid gap-2">
																<div className="grid gap-1">
																	<Input
																		type="time"
																		value={field.value}
																		onChange={(e) =>
																			field.onChange(e.target.value)
																		}
																		className="w-[160px]"
																	/>
																</div>
															</div>
														</div>
													</PopoverContent>
												</Popover>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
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
									{form.watch("scheduleDate.date") ? (
										<>
											{format(form.watch("scheduleDate.date"), "PPP")}
											{form.watch("scheduleDate.time") && (
												<span> at {form.watch("scheduleDate.time")}</span>
											)}
										</>
									) : (
										"Not scheduled"
									)}
								</p>
							</div>
						</div>
					</Card>
				</div>
			</div>
		</div>
	);
}
