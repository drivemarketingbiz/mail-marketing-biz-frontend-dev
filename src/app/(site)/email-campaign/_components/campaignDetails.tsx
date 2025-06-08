import { Card } from "@/components/ui/card";
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { MdOutlineCampaign } from "react-icons/md";
import { Sparkles } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import React from "react";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import {
	CampaignObjective,
	CampaignTone,
	GenerateCampaignResponse,
} from "@/interfaces/campaign-objective";
import { Response } from "@/interfaces/response";

interface CampaignDetailsProps {
	form: UseFormReturn<any>;
	emailConnections: any[] | undefined;
	isLoadingEmailConnections: boolean;
	campaignFormSchema: z.ZodType<any, any>;
	twilioNumber?: any;
	setEmailSteps: React.Dispatch<
		React.SetStateAction<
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
		>
	>;
}

export function CampaignDetails({
	form,
	emailConnections,
	isLoadingEmailConnections,
	campaignFormSchema,
	twilioNumber,
	setEmailSteps,
}: CampaignDetailsProps) {
	const [selectedObjective, setSelectedObjective] = useState<
		CampaignObjective | ""
	>("");
	const [selectedTone, setSelectedTone] = useState<CampaignTone | "">("");
	const [additionalContext, setAdditionalContext] = useState("");
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const { mutate: generateCampaign, isPending: isGenerating } = useApiMutation(
		"/email-campaigns/generate",
		"POST",
		{
			onSuccess: (response: Response<GenerateCampaignResponse>) => {
				const data = response.data;
				if (data?.success && data?.data) {
					const generatedContent = data.data;

					// Auto-fill basic campaign details
					form.setValue("name", generatedContent.campaignName);
					form.setValue("senderName", generatedContent.senderName);

					// Apply recommendations
					if (generatedContent.recommendations) {
						form.setValue(
							"scheduleType",
							generatedContent.recommendations.scheduleType as
								| "scheduled"
								| "immediate"
						);
						form.setValue(
							"dailyLimit",
							generatedContent.recommendations.dailyLimit
						);
						form.setValue(
							"stopOnReply",
							generatedContent.recommendations.stopOnReply
						);
					}

					// Create email steps from AI generated content
					if (generatedContent.steps && generatedContent.steps.length > 0) {
						const newSteps = generatedContent.steps.map((step, index) => {
							// Only enable SMS if:
							// 1. There's an SMS message generated
							// 2. Twilio is configured (twilioNumber exists)
							const hasSmsMessage =
								step.smsMessage && step.smsMessage.trim().length > 0;
							const twilioConfigured = !!twilioNumber;
							const shouldEnableSms = hasSmsMessage && twilioConfigured;

							return {
								id: crypto.randomUUID(),
								subject: step.subject,
								body: step.body,
								waitDuration: step.waitDuration,
								order: index,
								smsEnabled: Boolean(shouldEnableSms),
								smsMessages:
									shouldEnableSms && step.smsMessage
										? [
												{
													id: crypto.randomUUID(),
													body: step.smsMessage,
													order: 0,
												},
										  ]
										: [],
							};
						});

						form.setValue("steps", newSteps);
						setEmailSteps(newSteps);
					}

					// Determine success message based on SMS capability and personalization
					const smsInfo =
						twilioNumber &&
						generatedContent.steps.some((step) => step.smsMessage)
							? " with SMS messages"
							: "";

					const personalizationInfo = response.data.hasOnboardingContext
						? " using your brand profile"
						: "";

					const toneInfo = selectedTone
						? ` in ${selectedTone.toLowerCase()} tone`
						: "";

					toast({
						title: "Campaign generated successfully!",
						description: `Generated ${generatedContent.steps.length} step personalized campaign for ${selectedObjective}${smsInfo}${personalizationInfo}${toneInfo}`,
					});

					// Show AI tips in a separate toast
					if (
						generatedContent.recommendations?.tips &&
						generatedContent.recommendations.tips.length > 0
					) {
						setTimeout(() => {
							const tipPrefix = response.data.hasOnboardingContext
								? "💡 Personalized AI Recommendations"
								: "💡 AI Recommendations";

							toast({
								title: tipPrefix,
								description: generatedContent.recommendations.tips[0],
							});
						}, 2000);
					}

					// Show SMS availability warning if no Twilio configured but SMS content was requested
					if (
						!twilioNumber &&
						generatedContent.steps.some((step) => step.smsMessage)
					) {
						setTimeout(() => {
							toast({
								title: "📱 SMS Not Available",
								description:
									"Configure Twilio in settings to enable SMS messaging features",
								variant: "destructive",
							});
						}, 3000);
					}

					// Show onboarding suggestion if no personalization context
					if (!response.data.hasOnboardingContext) {
						setTimeout(() => {
							toast({
								title: "🎯 Get More Personalized Campaigns",
								description:
									"Complete your brand onboarding to generate highly personalized campaigns tailored to your business. Go to Onboarding →",
							});
						}, 4000);
					}
				}
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const handleGenerateCampaign = () => {
		if (!selectedObjective) {
			toast({
				title: "Please select an objective",
				description: "Choose a campaign objective before generating content",
				variant: "destructive",
			});
			return;
		}

		const payload: any = {
			objective: selectedObjective,
		};

		if (selectedTone) {
			payload.tone = selectedTone;
		}

		if (additionalContext.trim()) {
			payload.additionalContext = additionalContext.trim();
		}

		generateCampaign({
			params: {},
			body: payload,
		});
	};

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
				{/* Auto-generate Accordion Section */}
				<Accordion type="single" collapsible className="w-full">
					<AccordionItem
						value="ai-generate"
						className="border rounded-lg bg-muted/50 px-4"
					>
						<AccordionTrigger className="hover:no-underline py-3">
							<div className="flex items-center gap-3">
								<div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
									<Sparkles className="h-4 w-4 text-primary" />
								</div>
								<div className="text-left">
									<h4 className="font-medium text-sm">
										Auto-generate Campaign with AI
									</h4>
									<p className="text-xs text-muted-foreground">
										Select your objective and let AI create optimized content
										{twilioNumber ? " with SMS messaging" : ""} for you
									</p>
								</div>
							</div>
						</AccordionTrigger>
						<AccordionContent className="pb-4">
							<div className="space-y-4 pt-2">
								<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
									<div>
										<label className="text-xs font-medium text-muted-foreground mb-1 block">
											Campaign Objective *
										</label>
										<Select
											value={selectedObjective}
											onValueChange={(value) =>
												setSelectedObjective(value as CampaignObjective)
											}
										>
											<SelectTrigger className="h-9">
												<SelectValue placeholder="Select campaign objective" />
											</SelectTrigger>
											<SelectContent>
												{Object.values(CampaignObjective).map((objective) => (
													<SelectItem key={objective} value={objective}>
														{objective}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>

									<div>
										<label className="text-xs font-medium text-muted-foreground mb-1 block">
											Tone of Voice
										</label>
										<Select
											value={selectedTone}
											onValueChange={(value) =>
												setSelectedTone(value as CampaignTone)
											}
										>
											<SelectTrigger className="h-9">
												<SelectValue placeholder="Select tone (optional)" />
											</SelectTrigger>
											<SelectContent>
												{Object.values(CampaignTone).map((tone) => (
													<SelectItem key={tone} value={tone}>
														{tone}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>

								<div>
									<label className="text-xs font-medium text-muted-foreground mb-1 block">
										Additional Context & Instructions
									</label>
									<Textarea
										placeholder="Provide any specific instructions, mention key products/services, target specific pain points, or add any context to help AI generate better content..."
										value={additionalContext}
										onChange={(e) => setAdditionalContext(e.target.value)}
										className="h-20 text-sm resize-none"
										maxLength={500}
									/>
									<div className="text-xs text-muted-foreground mt-1">
										{additionalContext.length}/500 characters
									</div>
								</div>

								<Button
									type="button"
									onClick={handleGenerateCampaign}
									disabled={!selectedObjective || isGenerating}
									size="sm"
									className="w-full h-9"
									loading={isGenerating}
								>
									<Sparkles className="h-4 w-4" />
									Generate Campaign
								</Button>
							</div>
						</AccordionContent>
					</AccordionItem>
				</Accordion>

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
			</div>
		</Card>
	);
}
