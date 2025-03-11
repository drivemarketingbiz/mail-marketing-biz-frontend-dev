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
	FormDescription,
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
import { CalendarIcon, ClockIcon, SaveIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import Link from "next/link";
import { Email } from "@/interfaces/email";
import { ArrowRightIcon } from "lucide-react";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useToast } from "@/components/ui/use-toast";
import { Editor } from "@/components/editor";
import PageHeader from "@/components/pageheader";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect, useMemo } from "react";
import { MdCampaign, MdOutlineCampaign } from "react-icons/md";
import { RiContactsLine } from "react-icons/ri";
import { CheckCircleIcon } from "lucide-react";
import { PlusIcon } from "lucide-react";
import { CheckIcon } from "lucide-react";
import React from "react";
import { Switch } from "@/components/ui/switch";
import { ContactList } from "@/interfaces/job";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { TwilioCredentials } from "@/interfaces/twilio";
import { Settings2 } from "lucide-react";
import { VariableSelector } from "@/components/variable-selector";
import { EmailPreviewDialog } from "@/components/email-preview-dialog";
import { EyeIcon } from "lucide-react";
import { EmailCampaign } from "@/interfaces/email-campaign";
import { ClipLoader } from "react-spinners";
import { X } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

const campaignFormSchema = z
	.object({
		name: z.string().min(2, "Campaign name must be at least 2 characters"),
		domain: z.string().min(1, "Please select a domain"),
		fromEmails: z
			.array(z.string().email("Invalid from email address"))
			.min(1, "At least one sender email is required"),
		toEmail: z
			.string()
			.min(1, "Please select a recipient list or enter an email"),
		replyToEmail: z.string().email("Invalid reply-to email address"),
		senderName: z.string().min(2, "Sender name must be at least 2 characters"),
		stopOnReply: z.boolean().default(true),
		smsOnly: z.boolean().default(false),
		scheduleType: z.enum(["scheduled", "immediate"]),
		scheduleDate: z
			.object({
				date: z.date({
					required_error: "Please select a date",
				}),
				time: z.string().min(1, "Please select a time"),
			})
			.optional(),
		dailyLimit: z.number().min(1, "Daily limit must be at least 1").optional(),
		steps: z
			.array(
				z.object({
					subject: z.string().min(1, "Subject is required"),
					body: z.string().min(10, "Body must be at least 10 characters"),
					waitDuration: z.number().min(0, "Wait duration must be 0 or greater"),
					order: z.number(),
					smsEnabled: z.boolean().default(false),
					smsMessages: z
						.array(
							z.object({
								id: z.string(),
								body: z.string().min(1, "SMS message is required"),
								order: z.number(),
							})
						)
						.default([]),
				})
			)
			.min(1, "At least one email step is required"),
	})
	.refine(
		(data) => {
			if (data.scheduleType === "scheduled" && !data.scheduleDate) {
				return false;
			}
			return true;
		},
		{
			message: "Schedule date and time are required for scheduled campaigns",
			path: ["scheduleDate"],
		}
	)
	.refine(
		(data) => {
			if (data.scheduleType === "immediate" && !data.dailyLimit) {
				return false;
			}
			return true;
		},
		{
			message: "Daily limit is required for immediate campaigns",
			path: ["dailyLimit"],
		}
	)
	.superRefine((data, ctx) => {
		// For SMS-only campaigns, ensure each step has at least one SMS message
		if (data.smsOnly) {
			data.steps.forEach((step, index) => {
				if (!step.smsEnabled || step.smsMessages.length === 0) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: "SMS messages are required for SMS-only campaigns",
						path: [`steps.${index}.smsMessages`],
					});
				}
			});
		}
	});

type StepStatus = "pending" | "in_progress" | "completed";

interface ProgressStep {
	id: string;
	label: string;
	description: string;
	status: StepStatus;
}

const REQUIRED_FIELDS_BY_STEP = {
	details: ["name", "domain", "fromEmails", "senderName", "replyToEmail"],
	recipients: ["toEmail"],
	sequence: ["steps"],
} as const;

type SortOption = "newest" | "oldest" | "contacts" | "verified";

const ContactListCard = ({
	list,
	selected,
	onSelect,
}: {
	list: ContactList;
	selected: boolean;
	onSelect: () => void;
}) => {
	return (
		<div
			onClick={onSelect}
			className={cn(
				"relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-200",
				"hover:shadow-md hover:border-primary/50",
				"group flex flex-col gap-4",
				selected ? "border-primary bg-primary/5" : "border-gray-200"
			)}
		>
			<div
				className={cn(
					"absolute top-4 right-4 h-5 w-5 rounded-full border-2",
					"flex items-center justify-center transition-colors duration-200",
					selected ? "border-primary bg-primary" : "border-muted-foreground"
				)}
			>
				{selected && <CheckIcon className="h-3 w-3 text-white" />}
			</div>

			<div className="flex items-start gap-3 flex-col">
				<h3 className="font-medium max-w-[90%]">{list.name}</h3>
				<p className="text-sm text-muted-foreground">
					Created {format(new Date(list.createdAt), "MMM d, yyyy")}
				</p>
			</div>

			<div className="flex flex-col gap-3 mt-auto">
				<Separator className="w-full" />

				<div className="grid grid-cols-2 gap-4">
					<div className="space-y-1">
						<p className="text-sm text-muted-foreground">Total Contacts</p>
						<p className="font-medium">{list.contactsCount}</p>
					</div>
					<div className="space-y-1">
						<p className="text-sm text-muted-foreground">Verified</p>
						<p className="font-medium">{list.verifiedContactsCount}</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export default function NewCampaignPage() {
	const router = useRouter();
	const { toast } = useToast();

	const params = useParams();
	const campaignId = params.id as string;

	const { data: campaign, isFetching } = useApiQuery<Response<EmailCampaign>>(
		["campaign", campaignId],
		`/email-campaigns/${campaignId}`,
		{
			enabled: !!campaignId,
		}
	);

	const form = useForm<z.infer<typeof campaignFormSchema>>({
		resolver: zodResolver(campaignFormSchema),
		values: {
			name: campaign?.data?.name ?? "",
			domain: campaign?.data?.domain ?? "",
			fromEmails: campaign?.data?.fromEmails ?? [],
			toEmail: campaign?.data?.contactList?.id ?? "",
			replyToEmail: campaign?.data?.replyToEmail ?? "",
			senderName: campaign?.data?.senderName ?? "",
			stopOnReply: campaign?.data?.stopOnReply ?? true,
			smsOnly: campaign?.data?.smsOnly ?? false,
			scheduleType:
				campaign?.data?.startImmediately === false ? "scheduled" : "immediate",
			scheduleDate: campaign?.data?.scheduledFor
				? {
						date: new Date(campaign.data.scheduledFor),
						time: format(new Date(campaign.data.scheduledFor), "HH:mm"),
				  }
				: undefined,
			dailyLimit: campaign?.data?.dailyLimit ?? 10,
			steps:
				campaign?.data?.steps?.map((step) => ({
					subject: step.subject,
					body: step.body,
					waitDuration: step.waitDuration,
					order: step.order,
					smsEnabled: step.smsEnabled,
					smsMessages: step.smsMessages || [],
				})) ?? [],
		},
	});

	// Watch for smsOnly changes to automatically enable SMS for all steps
	useEffect(() => {
		const subscription = form.watch((value, { name }) => {
			if (name === "smsOnly" && value.smsOnly) {
				// Get current steps
				const currentSteps = form.getValues("steps");

				// Update each step to enable SMS
				currentSteps.forEach((step, index) => {
					form.setValue(`steps.${index}.smsEnabled`, true);

					// If no SMS messages exist, add an empty one
					if (!step.smsMessages || step.smsMessages.length === 0) {
						form.setValue(`steps.${index}.smsMessages`, [
							{
								id: uuidv4(),
								body: "",
								order: 0,
							},
						]);
					}
				});
			}
		});

		return () => subscription.unsubscribe();
	}, [form]);

	const showErrorToast = useErrorToast();

	const { mutate: createCampaign, isPending: isCreatingCampaign } =
		useApiMutation(`/email-campaigns/draft/${campaignId}/start`, "POST", {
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

	const { data: emailConnections, isFetching: isLoadingEmailConnections } =
		useApiQuery<Response<Email[]>>(["email-connections"], "/email-connections");

	const { data: contactLists, isFetching: isLoadingContactLists } = useApiQuery<
		Response<ContactList[]>
	>(["contact-lists"], "/contacts");

	const { data: twilioSettings } = useApiQuery<Response<TwilioCredentials>>(
		["twilio-settings"],
		"/settings/twilio"
	);

	const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([
		{
			id: "details",
			label: "Campaign Details",
			description: "Basic information",
			status: "in_progress",
		},
		{
			id: "recipients",
			label: "Recipients",
			description: "Select your audience",
			status: "pending",
		},
		{
			id: "sequence",
			label: "Sequence",
			description: "Design your emails",
			status: "pending",
		},
	]);

	// For the email sequence steps
	const [emailSteps, setEmailSteps] = useState<
		Array<{
			id: string;
			subject: string;
			body: string;
			waitDuration: number;
			order: number;
			smsEnabled: boolean;
			smsMessages: Array<{
				id: string;
				body: string;
				order: number;
			}>;
		}>
	>([
		{
			id: "1",
			subject: "",
			body: "",
			waitDuration: 0,
			order: 0,
			smsEnabled: false,
			smsMessages: [],
		},
	]);

	// Add this function to check step completion
	const getStepStatus = (stepId: string): StepStatus => {
		const requiredFields =
			REQUIRED_FIELDS_BY_STEP[stepId as keyof typeof REQUIRED_FIELDS_BY_STEP];
		const values = form.getValues();

		const isComplete = requiredFields.every((field) => {
			if (field === "steps") {
				return (
					values.steps?.length > 0 &&
					values.steps.every(
						(step) =>
							step.subject && step.body && step.waitDuration !== undefined
					)
				);
			}
			return !!values[field];
		});

		if (isComplete) return "completed";
		if (form.getValues(requiredFields[0])) return "in_progress";
		return "pending";
	};

	// Update the progress tracking effect
	useEffect(() => {
		const subscription = form.watch(() => {
			setProgressSteps((currentSteps) =>
				currentSteps.map((step) => ({
					...step,
					status: getStepStatus(step.id),
				}))
			);
		});

		return () => subscription.unsubscribe();
	}, [form.watch]);

	// Update the email steps effects
	useEffect(() => {
		const formattedSteps = emailSteps.map((step) => ({
			subject: step.subject,
			body: step.body,
			waitDuration: step.waitDuration,
			order: step.order,
			smsEnabled: step.smsEnabled,
			smsMessages: step.smsMessages,
		}));
		form.setValue("steps", formattedSteps);
	}, []);

	const addStep = () => {
		const newStep = {
			id: String(emailSteps.length + 1),
			subject: "",
			body: "",
			waitDuration: 24,
			order: emailSteps.length,
			smsEnabled: false,
			smsMessages: [],
		};

		setEmailSteps([...emailSteps, newStep]);

		const formattedStep = {
			subject: newStep.subject,
			body: newStep.body,
			waitDuration: newStep.waitDuration,
			order: newStep.order,
			smsEnabled: newStep.smsEnabled,
			smsMessages: newStep.smsMessages,
		};

		form.setValue("steps", [...form.getValues("steps"), formattedStep]);
	};

	const removeStep = (stepId: string) => {
		if (emailSteps.length > 1) {
			const newSteps = emailSteps.filter((step) => step.id !== stepId);
			setEmailSteps(newSteps);

			const formattedSteps = newSteps.map((step, index) => ({
				subject: step.subject,
				body: step.body,
				waitDuration: step.waitDuration,
				order: index,
				smsEnabled: step.smsEnabled,
				smsMessages: step.smsMessages,
			}));

			form.setValue("steps", formattedSteps);
		}
	};

	useEffect(() => {
		const formSteps = form.getValues("steps");
		if (!formSteps || formSteps.length !== emailSteps.length) {
			const formattedSteps = emailSteps.map((step) => ({
				subject: step.subject,
				body: step.body,
				waitDuration: step.waitDuration,
				order: step.order,
				smsEnabled: step.smsEnabled,
				smsMessages: step.smsMessages,
			}));
			form.setValue("steps", formattedSteps);
		}
	}, [emailSteps]);

	useEffect(() => {
		if (campaign?.data?.steps) {
			const formattedSteps = campaign.data.steps.map((step) => ({
				id: step.id,
				subject: step.subject,
				body: step.body,
				waitDuration: step.waitDuration,
				order: step.order,
				smsEnabled: step.smsEnabled,
				smsMessages: step.smsMessages || [],
			}));
			setEmailSteps(formattedSteps);
		}
	}, [campaign?.data?.steps]);

	// Update the SMS enable switch handler
	const handleSMSEnable = (index: number, checked: boolean) => {
		if (!twilioSettings?.data?.isActive && checked) {
			toast({
				variant: "destructive",
				title: "SMS not available",
				description: "Please configure your Twilio settings first",
			});
			return;
		}

		const newSteps = [...emailSteps];
		newSteps[index].smsEnabled = checked;
		if (checked) {
			// Add a default message when SMS is enabled
			newSteps[index].smsMessages = [
				{
					id: crypto.randomUUID(),
					body: "",
					order: 0,
				},
			];
		} else {
			// Clear messages when SMS is disabled
			newSteps[index].smsMessages = [];
		}
		setEmailSteps(newSteps);
		form.setValue(`steps.${index}.smsEnabled`, checked);
		form.setValue(`steps.${index}.smsMessages`, newSteps[index].smsMessages);
	};

	function onSubmit(values: z.infer<typeof campaignFormSchema>) {
		// Clean up the steps body content
		const cleanedSteps = values.steps.map((step) => ({
			...step,
			body: step.body
				.replace(
					/<span class="variable-tag"[^>]*>.*?⚡.*?{{(\w+)}}.*?<\/span>/g,
					"{{$1}}"
				)
				.replace(/&nbsp;/g, " ")
				.trim(),
		}));

		const payload: any = {
			name: values.name,
			domain: values.domain,
			fromEmails: values.fromEmails,
			replyToEmail: values.replyToEmail,
			senderName: values.senderName,
			stopOnReply: values.stopOnReply,
			contactListId: values.toEmail,
			steps: cleanedSteps,
		};

		if (values.scheduleType === "scheduled" && values.scheduleDate) {
			const scheduledDateTime = new Date(values.scheduleDate.date);
			const [hours, minutes] = values.scheduleDate.time.split(":");
			scheduledDateTime.setHours(parseInt(hours), parseInt(minutes));
			payload.scheduledFor = scheduledDateTime.toISOString();
		} else {
			payload.dailyLimit = values.dailyLimit;
			payload.startImmediately = true;
		}

		createCampaign({
			params: {},
			body: payload,
		});
	}

	const [searchQuery, setSearchQuery] = useState("");
	const [sortBy, setSortBy] = useState<SortOption>("newest");

	const filteredContactLists = useMemo(() => {
		if (!contactLists?.data) return [];

		let filtered = contactLists.data.filter((list) =>
			list.name.toLowerCase().includes(searchQuery.toLowerCase())
		);

		return filtered.sort((a, b) => {
			switch (sortBy) {
				case "newest":
					return (
						new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
					);
				case "oldest":
					return (
						new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
					);
				case "contacts":
					return b.contactsCount - a.contactsCount;
				case "verified":
					return (
						b.verifiedContactsCount / b.contactsCount -
						a.verifiedContactsCount / a.contactsCount
					);
				default:
					return 0;
			}
		});
	}, [contactLists?.data, searchQuery, sortBy]);

	const [previewStep, setPreviewStep] = useState<number | null>(null);

	const updateDraft = useApiMutation<
		Response<any>,
		z.infer<typeof campaignFormSchema>,
		{ id: string }
	>((params) => `/email-campaigns/draft/${params.id}`, "PATCH", {
		onSuccess: () => {
			// Success is handled in the individual functions
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const handleUpdateDraft = async () => {
		const values = form.getValues();

		const cleanedSteps = values.steps.map((step) => ({
			...step,
			body: step.body
				.replace(
					/<span class="variable-tag"[^>]*>.*?⚡.*?{{(\w+)}}.*?<\/span>/g,
					"{{$1}}"
				)
				.replace(/&nbsp;/g, " ")
				.trim(),
		}));

		const payload: any = {
			name: values.name,
			domain: values.domain,
			fromEmails: values.fromEmails,
			replyToEmail: values.replyToEmail,
			senderName: values.senderName,
			stopOnReply: values.stopOnReply,
			contactListId: values.toEmail,
			steps: cleanedSteps,
		};

		if (values.scheduleType === "scheduled" && values.scheduleDate) {
			const scheduledDateTime = new Date(values.scheduleDate.date);
			const [hours, minutes] = values.scheduleDate.time.split(":");
			scheduledDateTime.setHours(parseInt(hours), parseInt(minutes));
			payload.scheduledFor = scheduledDateTime.toISOString();
		} else {
			payload.dailyLimit = values.dailyLimit;
			payload.startImmediately = true;
		}

		try {
			await updateDraft.mutateAsync({
				params: { id: campaignId },
				body: {
					...payload,
				},
			});
			toast({
				title: "Draft saved",
				description: "Your campaign has been saved as a draft",
			});
			router.push("/email-campaign");
		} catch (error) {
			toast({
				title: "Error saving draft",
				description: "There was an error saving your campaign",
				variant: "destructive",
			});
		}
	};

	if (isFetching)
		return (
			<div className="w-full h-full flex items-center justify-center">
				<ClipLoader />
			</div>
		);

	if (!campaign) {
		router.push("/email-campaign");
	}

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<PageHeader
				title="Edit Campaign"
				description="Edit your drafted campaign details"
				backButton
			/>

			<Separator className="w-full" />

			<Form {...form}>
				<form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
					<div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
						<div className="lg:col-span-8 space-y-6">
							<div className="w-full flex items-center justify-between mb-8">
								<div className="flex-1 flex items-center">
									{progressSteps.map((step, index) => (
										<React.Fragment key={step.id}>
											<div className="flex items-center">
												<div
													className={cn(
														"w-8 h-8 rounded-full flex items-center justify-center transition-colors",
														step.status === "completed" &&
															"bg-primary text-white",
														step.status === "in_progress" &&
															"bg-primary/20 text-primary border-2 border-primary",
														step.status === "pending" &&
															"bg-muted text-muted-foreground"
													)}
												>
													{step.status === "completed" ? (
														<CheckIcon className="h-4 w-4" />
													) : (
														index + 1
													)}
												</div>
												<div className="ml-3">
													<p className="font-medium">{step.label}</p>
													<p className="text-sm text-muted-foreground">
														{step.description}
													</p>
												</div>
											</div>
											{index < progressSteps.length - 1 && (
												<div
													className={cn(
														"flex-1 mx-4 h-0.5",
														progressSteps[index + 1].status !== "pending"
															? "bg-primary"
															: "bg-border"
													)}
												/>
											)}
										</React.Fragment>
									))}
								</div>
							</div>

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

									<FormField
										control={form.control}
										name="smsOnly"
										render={({ field }) => (
											<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
												<div className="space-y-0.5">
													<FormLabel className="text-base">
														SMS Only Campaign
													</FormLabel>
													<FormDescription>
														Only send SMS messages and disable email sending for
														this campaign
													</FormDescription>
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
														) : emailConnections?.data &&
														  emailConnections.data.length > 0 ? (
															<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
																{emailConnections.data
																	.filter(
																		(connection) => connection.isDomainVerified
																	)
																	.map((connection) => (
																		<div
																			key={connection.id}
																			onClick={() => {
																				const currentEmails = field.value || [];
																				const emailIndex =
																					currentEmails.indexOf(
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
																				field.value?.includes(
																					connection.senderEmail
																				)
																					? "border-primary bg-primary/5"
																					: "border-gray-200"
																			)}
																		>
																			<div
																				className={cn(
																					"absolute top-4 right-4 h-5 w-5 rounded-full border-2",
																					"flex items-center justify-center transition-colors duration-200",
																					field.value?.includes(
																						connection.senderEmail
																					)
																						? "border-primary bg-primary"
																						: "border-muted-foreground"
																				)}
																			>
																				{field.value?.includes(
																					connection.senderEmail
																				) && (
																					<CheckIcon className="h-3 w-3 text-white" />
																				)}
																			</div>

																			<div className="space-y-1">
																				<p className="font-medium">
																					{connection.senderEmail}
																				</p>
																				<p className="text-sm text-muted-foreground">
																					{connection.domainName}
																				</p>
																			</div>

																			{connection.isDefault && (
																				<Badge
																					variant="secondary"
																					className="w-fit"
																				>
																					Default
																				</Badge>
																			)}
																		</div>
																	))}
															</div>
														) : (
															<div className="space-y-2">
																<div className="p-4 rounded-lg border-2 border-dashed border-gray-200 text-center">
																	<p className="text-sm text-muted-foreground">
																		No verified email connections available
																	</p>
																</div>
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

										<FormField
											control={form.control}
											name="domain"
											render={({ field }) => (
												<FormItem className="hidden">
													<FormControl>
														<Input {...field} />
													</FormControl>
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
								<div className="flex items-center justify-between mb-6">
									<div>
										<h3 className="text-lg font-semibold">Recipients</h3>
										<p className="text-sm text-muted-foreground">
											Choose who receives your emails
										</p>
									</div>
									<div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
										<RiContactsLine className="h-6 w-6 text-primary" />
									</div>
								</div>

								<FormField
									control={form.control}
									name="toEmail"
									render={({ field }) => (
										<FormItem className="space-y-4">
											<FormLabel>Select Recipients</FormLabel>
											<FormControl>
												<div className="space-y-6">
													{/* Search and filter */}
													<div className="flex items-center gap-4">
														<Input
															placeholder="Search contact lists..."
															className="max-w-sm"
															value={searchQuery}
															onChange={(e) => setSearchQuery(e.target.value)}
														/>
														<Select
															value={sortBy}
															onValueChange={(value: SortOption) =>
																setSortBy(value)
															}
														>
															<SelectTrigger className="w-[180px]">
																<SelectValue placeholder="Sort by" />
															</SelectTrigger>
															<SelectContent>
																<SelectItem value="newest">
																	Newest First
																</SelectItem>
																<SelectItem value="oldest">
																	Oldest First
																</SelectItem>
																<SelectItem value="contacts">
																	Most Contacts
																</SelectItem>
																<SelectItem value="verified">
																	Highest Verified
																</SelectItem>
															</SelectContent>
														</Select>
													</div>

													{/* Contact list grid */}
													{isLoadingContactLists ? (
														<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
															{[1, 2, 3].map((i) => (
																<div
																	key={i}
																	className="relative p-6 rounded-2xl border-2 border-gray-200 animate-pulse"
																>
																	<div className="flex items-center gap-3">
																		<div className="p-2 rounded-md bg-gray-200 w-10 h-10" />
																		<div className="space-y-2">
																			<div className="h-4 w-32 bg-gray-200 rounded" />
																			<div className="h-3 w-24 bg-gray-200 rounded" />
																		</div>
																	</div>
																	<div className="grid grid-cols-2 gap-4 mt-6">
																		<div className="space-y-2">
																			<div className="h-3 w-20 bg-gray-200 rounded" />
																			<div className="h-4 w-12 bg-gray-200 rounded" />
																		</div>
																		<div className="space-y-2">
																			<div className="h-3 w-16 bg-gray-200 rounded" />
																			<div className="h-4 w-12 bg-gray-200 rounded" />
																		</div>
																	</div>
																	<div className="mt-6 space-y-2">
																		<div className="flex justify-between">
																			<div className="h-3 w-24 bg-gray-200 rounded" />
																			<div className="h-3 w-8 bg-gray-200 rounded" />
																		</div>
																		<div className="h-2 bg-gray-200 rounded" />
																	</div>
																</div>
															))}
														</div>
													) : contactLists?.data ? (
														<>
															<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
																{filteredContactLists.map((list) => (
																	<ContactListCard
																		key={list.id}
																		list={list}
																		selected={field.value === list.id}
																		onSelect={() => field.onChange(list.id)}
																	/>
																))}
															</div>
															{filteredContactLists.length === 0 && (
																<div className="text-center py-8">
																	<div className="flex flex-col items-center gap-2">
																		<RiContactsLine className="h-8 w-8 text-muted-foreground" />
																		<h3 className="font-medium">
																			No Results Found
																		</h3>
																		<p className="text-sm text-muted-foreground">
																			Try adjusting your search or filters
																		</p>
																	</div>
																</div>
															)}
														</>
													) : (
														<div className="text-center py-8">
															<div className="flex flex-col items-center gap-2">
																<RiContactsLine className="h-8 w-8 text-muted-foreground" />
																<h3 className="font-medium">
																	No Contact Lists Found
																</h3>
																<p className="text-sm text-muted-foreground">
																	Create a contact list to start sending
																	campaigns
																</p>
																<Button
																	variant="outline"
																	className="mt-2"
																	onClick={() => router.push("/contacts/new")}
																>
																	Create Contact List
																</Button>
															</div>
														</div>
													)}
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</Card>

							<Card className="p-6">
								<div className="flex items-center justify-between mb-6">
									<div>
										<h3 className="text-lg font-semibold">Email Sequence</h3>
										<p className="text-sm text-muted-foreground">
											Design your email flow
										</p>
									</div>
									<Button onClick={addStep} variant="outline" className="gap-2">
										<PlusIcon className="h-4 w-4" /> Add Email
									</Button>
								</div>

								<FormField
									control={form.control}
									name="stopOnReply"
									render={({ field }) => (
										<FormItem className="flex items-center gap-3 my-6">
											<FormControl>
												<Switch
													checked={field.value}
													onCheckedChange={field.onChange}
												/>
											</FormControl>
											<FormLabel className="!m-0">
												Stop sequence if recipient replies
											</FormLabel>
										</FormItem>
									)}
								/>

								<div className="space-y-8">
									{emailSteps.map((step, index) => (
										<div key={step.id} className="relative">
											{index > 0 && (
												<div className="absolute -left-4 top-0 bottom-0 w-0.5 bg-border" />
											)}
											<Card className="p-6 border-l-4 border-l-primary">
												<div className="flex justify-between items-center mb-4">
													<div className="flex items-center gap-3">
														<div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">
															{index + 1}
														</div>
														<h4 className="font-medium">Email {index + 1}</h4>
													</div>
													<div className="flex items-center gap-2">
														<Button
															type="button"
															variant="outline"
															size="sm"
															onClick={() => setPreviewStep(index)}
															icon={<EyeIcon className="h-4 w-4" />}
														>
															Preview
														</Button>
														{emailSteps.length > 1 && (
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
																				const newSteps = [...emailSteps];
																				newSteps[index].waitDuration = Number(
																					e.target.value
																				);
																				setEmailSteps(newSteps);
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
																			const newSteps = [...emailSteps];
																			newSteps[index].subject = e.target.value;
																			setEmailSteps(newSteps);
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
																<div className="flex items-center justify-between w-full">
																	<FormLabel>Email Body</FormLabel>
																	<div className="flex items-center gap-2">
																		<VariableSelector
																			onSelectVariable={(variable) => {
																				const editor = document.querySelector(
																					`[data-editor-id="step-${index}"]`
																				) as HTMLDivElement;

																				if (editor) {
																					// Focus the editor first
																					editor.focus();

																					const selection =
																						window.getSelection();
																					const range =
																						selection?.getRangeAt(0);

																					if (range) {
																						const span =
																							document.createElement("span");
																						span.className = "variable-tag";
																						span.contentEditable = "false";
																						span.style.display = "inline-flex";
																						span.style.alignItems = "center";
																						span.style.gap = "0.25rem";

																						// Add a visual indicator that this is a variable
																						const varIcon =
																							document.createElement("span");
																						varIcon.innerHTML = "⚡";
																						varIcon.style.fontSize = "0.75rem";

																						span.appendChild(varIcon);

																						const varText =
																							document.createElement("span");
																						varText.innerText = variable;
																						span.appendChild(varText);

																						// Insert the variable
																						range.deleteContents();
																						range.insertNode(span);

																						// Move cursor after the inserted variable
																						range.setStartAfter(span);
																						range.setEndAfter(span);
																						selection?.removeAllRanges();
																						selection?.addRange(range);

																						// Trigger the onChange event
																						const event = new Event("input", {
																							bubbles: true,
																						});
																						editor.dispatchEvent(event);
																					}
																				}
																			}}
																		/>
																	</div>
																</div>
																<div className="space-y-2">
																	<FormControl>
																		<Editor
																			data-editor-id={`step-${index}`}
																			value={field.value}
																			onChange={(value) => {
																				field.onChange(value);
																				const newSteps = [...emailSteps];
																				newSteps[index].body = value;
																				setEmailSteps(newSteps);
																			}}
																			placeholder="Enter email content"
																		/>
																	</FormControl>
																	<FormMessage />
																</div>
															</FormItem>
														)}
													/>

													<FormField
														control={form.control}
														name={`steps.${index}.smsEnabled`}
														render={({ field }) => (
															<FormItem className="flex items-center gap-3 my-4">
																<FormControl>
																	<Switch
																		checked={field.value}
																		onCheckedChange={(checked) =>
																			handleSMSEnable(index, checked)
																		}
																		disabled={!twilioSettings?.data?.isActive}
																	/>
																</FormControl>
																<div className="flex-1 space-y-0.5">
																	<div className="flex items-center justify-between">
																		<FormLabel className="!m-0">
																			Enable SMS for this step
																		</FormLabel>
																		{!twilioSettings?.data?.isActive && (
																			<Link
																				href="/settings?tab=sms"
																				className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
																			>
																				<Settings2 className="h-4 w-4" />
																				Configure SMS
																			</Link>
																		)}
																	</div>
																	{!twilioSettings?.data?.isActive && (
																		<FormDescription className="flex items-center gap-2 text-amber-600 dark:text-amber-500">
																			<div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
																			SMS capabilities require Twilio
																			configuration
																		</FormDescription>
																	)}
																</div>
															</FormItem>
														)}
													/>

													{form.watch(`steps.${index}.smsEnabled`) && (
														<div className="space-y-4 mt-4">
															<div className="flex items-center justify-between">
																<FormLabel>SMS Messages</FormLabel>
																{(
																	form.watch(`steps.${index}.smsMessages`) || []
																).length > 0 && (
																	<Button
																		type="button"
																		variant="outline"
																		size="sm"
																		onClick={() => {
																			const currentMessages =
																				form.getValues(
																					`steps.${index}.smsMessages`
																				) || [];
																			form.setValue(
																				`steps.${index}.smsMessages`,
																				[
																					...currentMessages,
																					{
																						id: crypto.randomUUID(),
																						body: "",
																						order: currentMessages.length,
																					},
																				]
																			);
																		}}
																	>
																		Add Message
																	</Button>
																)}
															</div>

															{(
																form.watch(`steps.${index}.smsMessages`) || []
															).map((message, messageIndex) => (
																<div
																	key={message.id}
																	className="space-y-2 border rounded-lg p-4"
																>
																	<div className="flex items-center justify-between">
																		<FormLabel className="!m-0">
																			Message {messageIndex + 1}
																		</FormLabel>
																		{messageIndex > 0 && (
																			<Button
																				type="button"
																				variant="ghost"
																				size="sm"
																				className="h-8 w-8 p-0"
																				onClick={() => {
																					const currentMessages =
																						form.getValues(
																							`steps.${index}.smsMessages`
																						) || [];
																					form.setValue(
																						`steps.${index}.smsMessages`,
																						currentMessages.filter(
																							(_, i) => i !== messageIndex
																						)
																					);
																				}}
																			>
																				<X className="h-4 w-4" />
																			</Button>
																		)}
																	</div>

																	<FormField
																		control={form.control}
																		name={`steps.${index}.smsMessages.${messageIndex}.body`}
																		render={({ field }) => (
																			<FormItem>
																				<div className="flex items-center justify-between w-full">
																					<div className="flex items-center gap-2">
																						<VariableSelector
																							onSelectVariable={(variable) => {
																								const textarea =
																									document.querySelector(
																										`[data-sms-id="step-${index}-message-${messageIndex}"]`
																									) as HTMLTextAreaElement;

																								if (textarea) {
																									const start =
																										textarea.selectionStart;
																									const end =
																										textarea.selectionEnd;
																									const newValue =
																										textarea.value.substring(
																											0,
																											start
																										) +
																										variable +
																										textarea.value.substring(
																											end
																										);
																									field.onChange(newValue);
																								}
																							}}
																						/>
																					</div>
																				</div>
																				<FormControl>
																					<Textarea
																						data-sms-id={`step-${index}-message-${messageIndex}`}
																						placeholder="Enter SMS message"
																						className="h-24"
																						maxLength={160}
																						value={field.value || ""}
																						onChange={(e) =>
																							field.onChange(e.target.value)
																						}
																					/>
																				</FormControl>
																				<FormDescription>
																					{(field.value || "").length}/160
																					characters
																				</FormDescription>
																				<FormMessage />
																			</FormItem>
																		)}
																	/>
																</div>
															))}
														</div>
													)}
												</div>
											</Card>
										</div>
									))}
								</div>
							</Card>

							<Card className="p-6 !mb-6">
								<div className="flex items-center justify-between mb-6">
									<div>
										<h3 className="text-lg font-semibold">Schedule</h3>
										<p className="text-sm text-muted-foreground">
											Set when to start the campaign
										</p>
									</div>
									<div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
										<CalendarIcon className="h-6 w-6 text-primary" />
									</div>
								</div>

								<FormField
									control={form.control}
									name="scheduleType"
									render={({ field }) => (
										<FormItem className="mb-4">
											<FormLabel>Schedule Type</FormLabel>
											<Select
												onValueChange={(value) => {
													field.onChange(value);
													if (value === "immediate") {
														form.setValue("scheduleDate", undefined);
													} else {
														form.setValue("dailyLimit", undefined);
													}
												}}
												value={field.value}
											>
												<FormControl>
													<SelectTrigger>
														<SelectValue placeholder="Select schedule type" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													<SelectItem value="scheduled">
														Scheduled Date & Time
													</SelectItem>
													<SelectItem value="immediate">
														Start Immediately
													</SelectItem>
												</SelectContent>
											</Select>
										</FormItem>
									)}
								/>

								{form.watch("scheduleType") === "scheduled" ? (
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
														<PopoverContent
															className="w-auto p-0"
															align="start"
														>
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
																	{field.value || <span>Pick a time</span>}
																	<ClockIcon className="ml-auto h-4 w-4 opacity-50" />
																</Button>
															</FormControl>
														</PopoverTrigger>
														<PopoverContent
															className="w-auto p-4"
															align="start"
														>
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
								) : (
									<FormField
										control={form.control}
										name="dailyLimit"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Daily Email Limit</FormLabel>
												<FormControl>
													<Input
														type="number"
														min={1}
														placeholder="Enter daily email limit"
														{...field}
														onChange={(e) =>
															field.onChange(Number(e.target.value))
														}
													/>
												</FormControl>
												<FormDescription>
													Maximum number of emails to send per day
												</FormDescription>
												<FormMessage />
											</FormItem>
										)}
									/>
								)}
							</Card>
						</div>

						<div className="lg:col-span-4">
							<div className="space-y-6 sticky top-6">
								<Card className="p-6">
									<h3 className="text-lg font-semibold mb-4">
										Campaign Summary
									</h3>
									<div className="space-y-4">
										<div>
											<p className="text-sm text-muted-foreground">
												Campaign Name
											</p>
											<p className="font-medium">
												{form.watch("name") || "Untitled Campaign"}
											</p>
										</div>
										<Separator />
										<div>
											<p className="text-sm text-muted-foreground">From</p>
											<p className="font-medium">
												{form.watch("senderName")}{" "}
												{form.watch("fromEmails")?.length > 0 && (
													<>
														{"<"}
														{form.watch("fromEmails").join(", ")}
														{">"}
													</>
												)}
											</p>
										</div>
										<Separator />
										<div>
											<p className="text-sm text-muted-foreground">Schedule</p>
											<p className="font-medium">
												{form.watch("scheduleType") === "scheduled" ? (
													form.watch("scheduleDate.date") ? (
														<>
															{format(form.watch("scheduleDate.date"), "PPP")}
															{form.watch("scheduleDate.time") && (
																<span>
																	{" "}
																	at {form.watch("scheduleDate.time")}
																</span>
															)}
														</>
													) : (
														"Date not set"
													)
												) : (
													<>
														Immediate start
														{form.watch("dailyLimit") && (
															<span className="block text-sm text-muted-foreground mt-1">
																{form.watch("dailyLimit")} emails per day
															</span>
														)}
													</>
												)}
											</p>
										</div>
										<Separator />
										<div>
											<p className="text-sm text-muted-foreground">Sequence</p>
											<p className="font-medium">{emailSteps.length} emails</p>
										</div>
									</div>
								</Card>

								<Card className="p-6 bg-primary/5">
									<h3 className="text-lg font-semibold mb-4">
										Tips for Success
									</h3>
									<div className="space-y-3">
										<div className="flex items-start gap-3">
											<CheckCircleIcon className="h-5 w-5 text-primary mt-0.5" />
											<p className="text-sm">
												Personalize your subject lines for better open rates
											</p>
										</div>
										<div className="flex items-start gap-3">
											<CheckCircleIcon className="h-5 w-5 text-primary mt-0.5" />
											<p className="text-sm">
												Keep your emails concise and focused on one main goal
											</p>
										</div>
										<div className="flex items-start gap-3">
											<CheckCircleIcon className="h-5 w-5 text-primary mt-0.5" />
											<p className="text-sm">
												Test your campaign with different wait durations
											</p>
										</div>
									</div>
								</Card>

								<div className="flex justify-between space-x-4">
									<Button
										type="button"
										variant="outline"
										onClick={handleUpdateDraft}
										className="flex-1"
										loading={updateDraft.isPending}
										disabled={isCreatingCampaign}
										icon={<SaveIcon className="w-3.5 h-3.5" />}
									>
										Update Draft
									</Button>
									<Button
										type="submit"
										className="flex-1"
										loading={isCreatingCampaign}
										disabled={updateDraft.isPending}
										icon={<MdCampaign className="w-4 h-4" />}
									>
										Start Campaign
									</Button>
								</div>
							</div>
						</div>
					</div>
				</form>
			</Form>

			<EmailPreviewDialog
				isOpen={previewStep !== null}
				onClose={() => setPreviewStep(null)}
				previewData={
					previewStep !== null
						? {
								subject: emailSteps[previewStep]?.subject || "",
								body: emailSteps[previewStep]?.body || "",
								senderName: form.getValues("senderName"),
								fromEmail: form.getValues("fromEmails")[0],
						  }
						: {
								subject: "",
								body: "",
								senderName: "",
								fromEmail: "",
						  }
				}
			/>
		</div>
	);
}
