"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation } from "@/hooks/useApi";
import { A2PRegistration } from "@/interfaces/twilio";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, MessageSquare } from "lucide-react";
import { campaignFormSchema } from "./formSchema";
import CampaignFormStep from "./campaignFormStep";
import { motion, AnimatePresence } from "framer-motion";

interface CampaignRegistrationFormProps {
	a2pRegistration: A2PRegistration;
	onCampaignComplete: () => void;
	onCancel: () => void;
}

export default function CampaignRegistrationForm({
	a2pRegistration,
	onCampaignComplete,
	onCancel,
}: CampaignRegistrationFormProps) {
	const { toast } = useToast();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isComplete, setIsComplete] = useState(false);

	// Initialize form with existing data or defaults
	const form = useForm<z.infer<typeof campaignFormSchema>>({
		resolver: zodResolver(campaignFormSchema),
		mode: "onBlur",
		criteriaMode: "all",
		defaultValues: {
			brandType: a2pRegistration?.brandType || "Consumer",
			campaignUseCase: a2pRegistration?.campaignUseCase || "Transactional",
			messagingService: a2pRegistration?.messagingService || "Twilio",
			campaignDescription: a2pRegistration?.campaignDescription || "",
			sampleMessages: a2pRegistration?.sampleMessages || ["", "", ""],
			messageContents: {
				includesPhoneNumbers:
					a2pRegistration?.messageContents?.includesPhoneNumbers || false,
				includesLinks: a2pRegistration?.messageContents?.includesLinks || false,
			},
			endUserConsent: a2pRegistration?.endUserConsent || "",
			optInMessage: a2pRegistration?.optInMessage || "",
		},
	});

	// API mutation for saving campaign registration
	const { mutate: saveCampaignRegistration } = useApiMutation<
		any,
		z.infer<typeof campaignFormSchema>
	>("/settings/twilio/a2p-campaign", "POST", {
		onSuccess: () => {
			toast({
				title: "Campaign Registration Submitted",
				description:
					"Your A2P 10DLC campaign registration has been submitted successfully.",
			});
			setIsComplete(true);
		},
		onError: (error) => {
			toast({
				variant: "destructive",
				title: "Error submitting campaign registration",
				description:
					error.response?.data?.meta?.errors?.[0] || "An error occurred",
			});
			setIsSubmitting(false);
		},
	});

	// Handle form submission
	const onSubmit = (values: z.infer<typeof campaignFormSchema>) => {
		setIsSubmitting(true);
		saveCampaignRegistration({ params: {}, body: values });
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<div className="bg-primary/10 p-2 rounded-full">
						<MessageSquare className="h-5 w-5 text-primary" />
					</div>
					<h3 className="text-lg font-medium">Campaign Registration</h3>
				</div>
				<Button
					variant="outline"
					size="sm"
					onClick={onCancel}
					className="gap-2"
					disabled={isSubmitting}
				>
					<ArrowLeft className="h-4 w-4" />
					Back to Status
				</Button>
			</div>

			<Card className="border shadow-sm">
				<CardContent className="p-0">
					<div className="p-6">
						<Form {...form}>
							<form onSubmit={form.handleSubmit(onSubmit)}>
								<AnimatePresence mode="wait">
									<motion.div
										key={isComplete ? "complete" : "form"}
										initial={{ opacity: 0, x: 20 }}
										animate={{ opacity: 1, x: 0 }}
										exit={{ opacity: 0, x: -20 }}
										transition={{ duration: 0.3 }}
									>
										{!isComplete ? (
											<CampaignFormStep
												form={form}
												handlePreviousStep={onCancel}
												isSubmitting={isSubmitting}
											/>
										) : (
											<div className="flex flex-col items-center justify-center py-12 text-center">
												<div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
													<CheckCircle2 className="h-8 w-8 text-green-600" />
												</div>
												<h3 className="text-xl font-semibold mb-2">
													Campaign Registration Submitted!
												</h3>
												<p className="text-muted-foreground mb-6 max-w-md">
													Your A2P 10DLC campaign registration has been
													submitted successfully. You can now send SMS messages
													with improved deliverability.
												</p>
												<Button
													type="button"
													onClick={onCampaignComplete}
													className="gap-2"
												>
													View Registration Status
												</Button>
											</div>
										)}
									</motion.div>
								</AnimatePresence>
							</form>
						</Form>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
