import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import { Email } from "@/interfaces/email";
import { ContactList } from "@/interfaces/job";
import { TwilioCredentials } from "@/interfaces/twilio";
import { EmailCampaignStatus } from "@/interfaces/email-campaign";
import { v4 as uuidv4 } from "uuid";

import { ProgressStep, ProgressSteps } from "./progressSteps";
import { CampaignDetails } from "./campaignDetails";
import { RecipientSelector } from "./recipientSelector";
import { EmailSequence } from "./emailSequence";
import { ScheduleSettings } from "./scheduleSettings";
import { Button } from "@/components/ui/button";

// Define the campaign form schema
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
					subject: z.string().optional(),
					body: z.string().optional(),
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
						.optional(),
				})
			)
			.min(1, "At least one step is required"),
	})
	.refine(
		(data) => {
			if (data.scheduleType === "scheduled") {
				return !!data.scheduleDate;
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
			if (data.scheduleType === "immediate") {
				return !!data.dailyLimit;
			}
			return true;
		},
		{
			message: "Daily limit is required for immediate campaigns",
			path: ["dailyLimit"],
		}
	)
	.refine(
		(data) => {
			if (data.smsOnly) {
				return data.steps.every(
					(step) =>
						step.smsEnabled &&
						step.smsMessages &&
						step.smsMessages.length > 0 &&
						step.smsMessages.every((msg) => msg.body.trim().length > 0)
				);
			}
			return true;
		},
		{
			message:
				"All steps must have SMS enabled and at least one SMS message for SMS-only campaigns",
			path: ["steps"],
		}
	)
	.superRefine((data, ctx) => {
		// Only validate email fields if not in SMS-only mode
		if (!data.smsOnly) {
			data.steps.forEach((step, index) => {
				if (!step.subject || step.subject.length < 1) {
					ctx.addIssue({
						code: z.ZodIssueCode.too_small,
						minimum: 1,
						type: "string",
						inclusive: true,
						message: "Subject is required",
						path: [`steps.${index}.subject`],
					});
				}

				if (!step.body || step.body.length < 10) {
					ctx.addIssue({
						code: z.ZodIssueCode.too_small,
						minimum: 10,
						type: "string",
						inclusive: true,
						message: "Body must be at least 10 characters",
						path: [`steps.${index}.body`],
					});
				}
			});
		}
	});

interface CampaignFormProps {
	initialData?: any;
	isEdit?: boolean;
}

export function CampaignForm({
	initialData,
	isEdit = false,
}: CampaignFormProps) {
	const router = useRouter();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	// Process initial data for form
	const processedInitialData = useMemo(() => {
		if (!initialData) return null;

		// Create a processed copy of the initial data
		const processed = {
			...initialData,
			// Ensure these are always arrays even if null in API response
			fromEmails: initialData.fromEmails || [],
			steps: initialData.steps || [],
		};

		// Set schedule type based on API data
		if (initialData.scheduledFor) {
			processed.scheduleType = "scheduled";

			// Parse the scheduled date and time
			const scheduledDate = new Date(initialData.scheduledFor);
			processed.scheduleDate = {
				date: scheduledDate,
				time: `${scheduledDate
					.getHours()
					.toString()
					.padStart(2, "0")}:${scheduledDate
					.getMinutes()
					.toString()
					.padStart(2, "0")}`,
			};
		} else {
			processed.scheduleType = "immediate";
			processed.dailyLimit = initialData.dailyLimit || 10;
		}

		// If contact list is available, set the toEmail field
		if (initialData.contactList && initialData.contactList.id) {
			processed.toEmail = initialData.contactList.id;
		}

		return processed;
	}, [initialData]);

	// Initialize form with default values or processed initial data if editing
	const form = useForm<z.infer<typeof campaignFormSchema>>({
		resolver: zodResolver(campaignFormSchema),
		defaultValues: processedInitialData || {
			name: "",
			domain: "",
			fromEmails: [],
			toEmail: "",
			replyToEmail: "",
			senderName: "",
			stopOnReply: true,
			smsOnly: false,
			scheduleType: "immediate",
			dailyLimit: 10,
			steps: [
				{
					subject: "",
					body: "",
					waitDuration: 0,
					order: 0,
					smsEnabled: false,
					smsMessages: [],
				},
			],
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

	useEffect(() => {
		updateProgressSteps(form.getValues());

		const subscription = form.watch((formValues) => {
			updateProgressSteps(formValues);
		});

		function updateProgressSteps(formValues: any) {
			const updatedSteps = [...progressSteps];

			// Check Campaign Details completion
			const detailsComplete =
				!!formValues.name &&
				formValues.name.length >= 2 &&
				!!formValues.domain &&
				formValues.domain.length > 0 &&
				!!formValues.fromEmails &&
				formValues.fromEmails.length > 0 &&
				!!formValues.replyToEmail &&
				formValues.replyToEmail.length > 0 &&
				!!formValues.senderName &&
				formValues.senderName.length >= 2;

			// Check Recipients completion - more explicit check
			const recipientsComplete =
				!!formValues.toEmail && formValues.toEmail.length > 0;

			// Check Sequence completion
			const sequenceComplete =
				!!formValues.steps &&
				formValues.steps.length > 0 &&
				formValues.steps.every((step: any) => {
					if (formValues.smsOnly) {
						return (
							!!step &&
							step.smsEnabled &&
							!!step.smsMessages &&
							step.smsMessages.length > 0 &&
							step.smsMessages.every(
								(msg: any) => !!msg && !!msg.body && msg.body.trim().length > 0
							)
						);
					} else {
						return (
							!!step &&
							!!step.subject &&
							step.subject.length > 0 &&
							!!step.body &&
							step.body.length >= 10
						);
					}
				});

			// Update status for each step
			if (detailsComplete) {
				updatedSteps[0].status = "completed";

				if (recipientsComplete) {
					updatedSteps[1].status = "completed";

					if (sequenceComplete) {
						updatedSteps[2].status = "completed";
					} else {
						updatedSteps[2].status = "in_progress";
					}
				} else {
					updatedSteps[1].status = "in_progress";
					updatedSteps[2].status = "pending";
				}
			} else {
				updatedSteps[0].status = "in_progress";
				updatedSteps[1].status = "pending";
				updatedSteps[2].status = "pending";
			}

			// Only update state if there are actual changes
			if (JSON.stringify(updatedSteps) !== JSON.stringify(progressSteps)) {
				setProgressSteps(updatedSteps);
			}
		}

		return () => {
			subscription.unsubscribe();
		};
	}, [form]);

	// API mutations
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

	const { mutate: saveDraft, isPending: isSavingDraft } = useApiMutation(
		"/email-campaigns/draft",
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Draft saved",
					description: "Your campaign has been saved as a draft",
				});
				router.push("/email-campaign");
			},
			onError: () => {
				toast({
					title: "Error saving draft",
					description: "There was an error saving your campaign",
					variant: "destructive",
				});
			},
		}
	);

	// API queries
	const { data: emailConnections, isFetching: isLoadingEmailConnections } =
		useApiQuery<Response<Email[]>>(
			["email-connections-true"],
			"/email-connections?status=true"
		);

	const { data: contactLists, isFetching: isLoadingContactLists } = useApiQuery<
		Response<ContactList[]>
	>(["contact-lists"], "/contacts");

	const { data: twilioSettings } = useApiQuery<Response<TwilioCredentials>>(
		["twilio-settings"],
		"/settings/twilio"
	);

	// Progress steps state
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

	// Email steps state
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
	>(
		initialData?.steps?.map((step: any, index: number) => ({
			id: step.id || uuidv4(),
			subject: step.subject || "",
			body: step.body || "",
			waitDuration: step.waitDuration || (index === 0 ? 0 : 24),
			order: step.order || index,
			smsEnabled: step.smsEnabled || false,
			smsMessages: step.smsMessages || [],
		})) || [
			{
				id: uuidv4(),
				subject: "",
				body: "",
				waitDuration: 0,
				order: 0,
				smsEnabled: false,
				smsMessages: [],
			},
		]
	);

	// Form submission handler
	const onSubmit = async (values: z.infer<typeof campaignFormSchema>) => {
		// Clean up the steps data
		const cleanedSteps = values.steps.map((step) => {
			const cleanedStep = { ...step };

			// If SMS is not enabled, remove SMS messages
			if (!step.smsEnabled) {
				cleanedStep.smsMessages = [];
			}

			return cleanedStep;
		});

		const payload: any = {
			name: values.name,
			domain: values.domain,
			fromEmails: values.fromEmails,
			replyToEmail: values.replyToEmail,
			senderName: values.senderName,
			stopOnReply: values.stopOnReply,
			contactListId: values.toEmail,
			steps: cleanedSteps,
			smsOnly: values.smsOnly,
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
	};

	// Save draft handler
	const handleSaveDraft = () => {
		const values = form.getValues();

		// Clean up the steps data
		const cleanedSteps = values.steps.map((step) => {
			const cleanedStep = { ...step };

			// If SMS is not enabled, remove SMS messages
			if (!step.smsEnabled) {
				cleanedStep.smsMessages = [];
			}

			return cleanedStep;
		});

		const payload: any = {
			name: values.name,
			domain: values.domain,
			fromEmails: values.fromEmails,
			replyToEmail: values.replyToEmail,
			senderName: values.senderName,
			stopOnReply: values.stopOnReply,
			contactListId: values.toEmail,
			steps: cleanedSteps,
			smsOnly: values.smsOnly,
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

		if (isEdit && initialData) {
			saveDraft({
				params: {},
				body: {
					...payload,
					id: initialData.id,
					status: EmailCampaignStatus.DRAFT,
				},
			});
		} else {
			saveDraft({
				params: {},
				body: {
					...payload,
					status: EmailCampaignStatus.DRAFT,
				},
			});
		}
	};

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<Separator className="w-full" />

			<Form {...form}>
				<form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
					<div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
						<div className="lg:col-span-8 space-y-6">
							<ProgressSteps steps={progressSteps} />

							<CampaignDetails
								form={form}
								emailConnections={emailConnections?.data}
								isLoadingEmailConnections={isLoadingEmailConnections}
								campaignFormSchema={campaignFormSchema}
								twilioNumber={twilioSettings?.data}
							/>

							<RecipientSelector
								form={form}
								contactLists={contactLists?.data}
								isLoadingContactLists={isLoadingContactLists}
							/>

							<EmailSequence
								form={form}
								emailSteps={emailSteps}
								setEmailSteps={setEmailSteps}
								smsOnly={form.watch("smsOnly")}
								twilioConfigured={!!twilioSettings?.data}
								twilioNumber={twilioSettings?.data}
							/>

							<ScheduleSettings form={form} />
						</div>

						<div className="lg:col-span-4">
							<div className="space-y-6 sticky top-6">
								{/* Campaign Summary Card */}
								<div className="p-6 bg-background rounded-2xl border border-gray-300">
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
												{form.watch("senderName") || ""}
												{form.watch("fromEmails")?.length > 0 &&
													form.watch("senderName") && (
														<>
															{" <"}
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
															{form
																.watch("scheduleDate.date")
																.toLocaleDateString()}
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
															<p className="text-sm text-muted-foreground mt-1">
																{form.watch("dailyLimit")}{" "}
																{form.watch("smsOnly") ? "messages" : "emails"}{" "}
																per day
															</p>
														)}
													</>
												)}
											</p>
										</div>
										<Separator />
										<div>
											<p className="text-sm text-muted-foreground">Sequence</p>
											<p className="font-medium">
												{emailSteps.length}{" "}
												{form.watch("smsOnly") ? "messages" : "emails"}
											</p>
										</div>
									</div>
								</div>

								{/* Tips for Success Card */}
								<div className="p-6 bg-blue-50 rounded-2xl border border-blue-200">
									<h3 className="text-lg font-semibold mb-4">
										Tips for Success
									</h3>
									<div className="space-y-4">
										<div className="flex items-start gap-3">
											<div className="text-blue-500 flex-shrink-0 mt-0.5">
												<svg
													width="20"
													height="20"
													viewBox="0 0 24 24"
													fill="none"
													xmlns="http://www.w3.org/2000/svg"
												>
													<circle
														cx="12"
														cy="12"
														r="10"
														stroke="currentColor"
														strokeWidth="2"
														fill="none"
													/>
													<path
														d="M8 12L11 15L16 9"
														stroke="currentColor"
														strokeWidth="2"
														strokeLinecap="round"
														strokeLinejoin="round"
													/>
												</svg>
											</div>
											<p className="text-sm">
												Personalize your subject lines with variables for better
												open rates
											</p>
										</div>
										<div className="flex items-start gap-3">
											<div className="text-blue-500 flex-shrink-0 mt-0.5">
												<svg
													width="20"
													height="20"
													viewBox="0 0 24 24"
													fill="none"
													xmlns="http://www.w3.org/2000/svg"
												>
													<circle
														cx="12"
														cy="12"
														r="10"
														stroke="currentColor"
														strokeWidth="2"
														fill="none"
													/>
													<path
														d="M8 12L11 15L16 9"
														stroke="currentColor"
														strokeWidth="2"
														strokeLinecap="round"
														strokeLinejoin="round"
													/>
												</svg>
											</div>
											<p className="text-sm">
												Keep your emails concise and focused on one main goal
											</p>
										</div>
										<div className="flex items-start gap-3">
											<div className="text-blue-500 flex-shrink-0 mt-0.5">
												<svg
													width="20"
													height="20"
													viewBox="0 0 24 24"
													fill="none"
													xmlns="http://www.w3.org/2000/svg"
												>
													<circle
														cx="12"
														cy="12"
														r="10"
														stroke="currentColor"
														strokeWidth="2"
														fill="none"
													/>
													<path
														d="M8 12L11 15L16 9"
														stroke="currentColor"
														strokeWidth="2"
														strokeLinecap="round"
														strokeLinejoin="round"
													/>
												</svg>
											</div>
											<p className="text-sm">
												Test your campaign with different wait durations
											</p>
										</div>
									</div>
								</div>

								{/* Form Actions */}
								<div className="flex gap-4">
									<Button
										type="button"
										variant="outline"
										onClick={handleSaveDraft}
										disabled={isSavingDraft || !form.formState.isDirty}
										className="flex-1 rounded-full"
									>
										{isSavingDraft ? (
											<>
												<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent" />
												Saving...
											</>
										) : (
											<>
												<svg
													className="mr-2 h-4 w-4"
													xmlns="http://www.w3.org/2000/svg"
													width="24"
													height="24"
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													strokeWidth="2"
													strokeLinecap="round"
													strokeLinejoin="round"
												>
													<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
													<polyline points="17 21 17 13 7 13 7 21"></polyline>
													<polyline points="7 3 7 8 15 8"></polyline>
												</svg>
												{isEdit ? "Update Draft" : "Save as Draft"}
											</>
										)}
									</Button>
									<Button
										type="submit"
										disabled={isCreatingCampaign || !form.formState.isDirty}
										className="flex-1 bg-blue-500 hover:bg-blue-600 rounded-full"
									>
										{isCreatingCampaign ? (
											<>
												<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
												Submitting...
											</>
										) : (
											<>
												<svg
													className="mr-2 h-4 w-4"
													xmlns="http://www.w3.org/2000/svg"
													width="24"
													height="24"
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													strokeWidth="2"
													strokeLinecap="round"
													strokeLinejoin="round"
												>
													<path d="M5 12h14"></path>
													<path d="M12 5l7 7-7 7"></path>
												</svg>
												{isEdit ? "Start Campaign" : "Create Campaign"}
											</>
										)}
									</Button>
								</div>
							</div>
						</div>
					</div>
				</form>
			</Form>
		</div>
	);
}
