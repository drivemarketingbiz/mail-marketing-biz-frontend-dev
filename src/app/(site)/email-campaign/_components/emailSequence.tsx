import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Editor, EditorRef } from "@/components/editor";
import { VariableSelector } from "@/components/variable-selector";
import { EmailPreviewDialog } from "@/components/email-preview-dialog";
import { SmsMessages } from "./smsMessages";
import { UseFormReturn } from "react-hook-form";
import {
	PlusIcon,
	X,
	EyeIcon,
	Clock,
	Mail,
	ArrowDown,
	AlertTriangle,
} from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TwilioCredentials } from "@/interfaces/twilio";

interface EmailSequenceProps {
	form: UseFormReturn<any>;
	emailSteps: Array<{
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
	}>;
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
	smsOnly: boolean;
	twilioConfigured: boolean;
	twilioNumber?: TwilioCredentials;
}

export function EmailSequence({
	form,
	emailSteps,
	setEmailSteps,
	smsOnly,
	twilioConfigured,
	twilioNumber,
}: EmailSequenceProps) {
	const [previewStep, setPreviewStep] = useState<number | null>(null);
	const editorRefs = useRef<Map<number, React.RefObject<EditorRef>>>(new Map());

	// Check if Twilio phone number is not active
	const isTwilioNumberInactive = twilioNumber && !twilioNumber.isActive;

	// Initialize refs for each step
	useEffect(() => {
		emailSteps.forEach((_, index) => {
			if (!editorRefs.current.has(index)) {
				editorRefs.current.set(index, React.createRef<EditorRef>());
			}
		});
	}, [emailSteps.length]);

	// If SMS-only is enabled and Twilio number is inactive, disable SMS-only mode
	useEffect(() => {
		if (smsOnly && isTwilioNumberInactive) {
			form.setValue("smsOnly", false);
		}
	}, [smsOnly, isTwilioNumberInactive]);

	const addStep = () => {
		// Preserve existing form values by getting current steps from form
		const currentSteps = form.getValues("steps") || [];

		const newStep = {
			id: uuidv4(),
			subject: "",
			body: "",
			waitDuration: 24,
			order: emailSteps.length,
			smsEnabled: smsOnly,
			smsMessages: smsOnly
				? [
						{
							id: uuidv4(),
							body: "",
							order: 0,
						},
				  ]
				: [],
		};

		const updatedSteps = [...currentSteps, newStep];
		setEmailSteps(updatedSteps);

		// Update form values - this will preserve all existing values
		form.setValue("steps", updatedSteps);
	};

	const removeStep = (index: number) => {
		const updatedSteps = emailSteps.filter((_, i) => i !== index);
		// Update order for remaining steps
		updatedSteps.forEach((step, i) => {
			step.order = i;
		});
		setEmailSteps(updatedSteps);

		// Update form values
		form.setValue("steps", updatedSteps);
	};

	return (
		<div className="space-y-6">
			{isTwilioNumberInactive && (
				<Alert
					variant="default"
					className="mb-4 border-yellow-300 bg-yellow-50"
				>
					<AlertTriangle className="h-4 w-4 text-yellow-600" />
					<AlertTitle className="text-yellow-800">
						Twilio Phone Number Not Active
					</AlertTitle>
					<AlertDescription className="text-yellow-700">
						Your Twilio phone number is not active. You cannot create SMS-only
						campaigns or enable SMS steps until your Twilio number is active.
						Please visit your
						<a
							href="/settings?tab=sms"
							className="font-medium underline ml-1 text-yellow-800"
						>
							Twilio settings
						</a>{" "}
						to activate your phone number.
					</AlertDescription>
				</Alert>
			)}

			<Card className="p-6 rounded-2xl">
				<div className="flex items-center justify-between mb-6">
					<div>
						<h3 className="text-lg font-semibold">
							{smsOnly ? "SMS Sequence" : "Email Sequence"}
						</h3>
						<p className="text-sm text-muted-foreground">
							{smsOnly ? "Design your SMS flow" : "Design your email flow"}
						</p>
					</div>
					<Button
						type="button"
						variant="outline"
						className="gap-2 rounded-full"
						onClick={addStep}
					>
						<PlusIcon className="h-4 w-4" />{" "}
						{smsOnly ? "Add Step" : "Add Email"}
					</Button>
				</div>

				<FormField
					control={form.control}
					name="stopOnReply"
					render={({ field }) => (
						<FormItem className="flex items-center gap-3 mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
							<FormControl>
								<Switch
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
							<div>
								<FormLabel className="!m-0 font-medium">
									Stop sequence if recipient replies
								</FormLabel>
								<p className="text-xs text-muted-foreground mt-1">
									Automatically stop sending follow-up{" "}
									{smsOnly ? "messages" : "emails"} when a recipient responds
								</p>
							</div>
						</FormItem>
					)}
				/>

				<div className="space-y-8">
					{emailSteps.map((step, index) => (
						<div key={step.id} className="relative">
							{index > 0 && (
								<div className="absolute left-6 -top-4 flex flex-col items-center">
									<ArrowDown className="h-4 w-4 text-muted-foreground" />
									<div className="text-xs font-medium text-muted-foreground mt-1">
										Wait {step.waitDuration}h
									</div>
								</div>
							)}

							<Card
								className={cn(
									"p-6 border-l-4 shadow-sm",
									index === 0 ? "border-l-blue-500" : "border-l-blue-400"
								)}
							>
								<div className="flex justify-between items-center mb-4">
									<div className="flex items-center gap-3">
										<div
											className={cn(
												"w-8 h-8 rounded-full flex items-center justify-center text-white",
												index === 0 ? "bg-blue-500" : "bg-blue-400"
											)}
										>
											{index + 1}
										</div>
										<h4 className="font-medium">
											{index === 0
												? smsOnly
													? "Initial Message"
													: "Initial Email"
												: smsOnly
												? `Follow-up Message ${index}`
												: `Follow-up ${index}`}
										</h4>
									</div>
									<div className="flex items-center gap-2">
										{!smsOnly && (
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={() => setPreviewStep(index)}
												className="gap-1 rounded-full"
											>
												<EyeIcon className="h-3.5 w-3.5" />
												<span>Preview</span>
											</Button>
										)}
										{index > 0 && (
											<Button
												type="button"
												variant="ghost"
												size="sm"
												onClick={() => removeStep(index)}
												className="text-red-500 hover:text-red-600 hover:bg-red-50"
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
													<div className="flex items-center gap-2 mb-1.5">
														<Clock className="h-4 w-4 text-muted-foreground" />
														<FormLabel className="!m-0">
															Wait Duration (hours)
														</FormLabel>
													</div>
													<FormControl>
														<Input
															type="number"
															min="0"
															placeholder="24"
															className="max-w-xs"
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

									{!smsOnly && (
										<>
											<FormField
												control={form.control}
												name={`steps.${index}.subject`}
												render={({ field }) => (
													<FormItem>
														<div className="flex items-center justify-between mb-1.5 w-full">
															<FormLabel className="!m-0">
																Subject Line
															</FormLabel>

															<VariableSelector
																onSelectVariable={(variable) => {
																	// Get current cursor position or end of input
																	const input = document.querySelector(
																		`input[name="steps.${index}.subject"]`
																	) as HTMLInputElement;

																	if (input) {
																		const start =
																			input.selectionStart ||
																			input.value.length;
																		const end =
																			input.selectionEnd || input.value.length;

																		// Insert variable at cursor position
																		const newValue =
																			input.value.substring(0, start) +
																			variable +
																			input.value.substring(end);

																		// Update field value
																		field.onChange(newValue);

																		// Update emailSteps state
																		const newSteps = [...emailSteps];
																		newSteps[index].subject = newValue;
																		setEmailSteps(newSteps);

																		// Set cursor position after variable
																		setTimeout(() => {
																			input.focus();
																			input.setSelectionRange(
																				start + variable.length,
																				start + variable.length
																			);
																		}, 0);
																	}
																}}
															/>
														</div>
														<FormControl>
															<div className="relative flex items-center w-full">
																<Input
																	placeholder="Enter a compelling subject line"
																	{...field}
																	className="pr-[120px]"
																	onChange={(e) => {
																		field.onChange(e);
																		const newSteps = [...emailSteps];
																		newSteps[index].subject = e.target.value;
																		setEmailSteps(newSteps);
																	}}
																/>
															</div>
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
														<div className="flex items-center justify-between w-full mb-1.5">
															<FormLabel className="!m-0">
																Email Content
															</FormLabel>
															<div className="flex items-center gap-2">
																<VariableSelector
																	onSelectVariable={(variable) => {
																		const editorRef =
																			editorRefs.current.get(index);
																		if (editorRef?.current) {
																			editorRef.current.insertVariable(
																				variable
																			);
																		}
																	}}
																/>
															</div>
														</div>
														<FormControl>
															<div className="border rounded-lg overflow-hidden">
																<Editor
																	ref={editorRefs.current.get(index)}
																	data-editor-id={`step-${index}`}
																	value={field.value}
																	onChange={(value) => {
																		field.onChange(value);
																		const newSteps = [...emailSteps];
																		newSteps[index].body = value;
																		setEmailSteps(newSteps);
																	}}
																	placeholder="Write your email content here..."
																/>
															</div>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
										</>
									)}

									{twilioConfigured && (
										<>
											<FormField
												control={form.control}
												name={`steps.${index}.smsEnabled`}
												render={({ field }) => (
													<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 mt-6 bg-gray-50">
														<div className="space-y-0.5">
															<FormLabel className="text-base">
																Enable SMS for this step
															</FormLabel>
															<FormMessage />
															<div className="text-sm text-muted-foreground">
																Send SMS messages along with this email
																{isTwilioNumberInactive && (
																	<span className="text-yellow-600 ml-1">
																		(Unavailable -{" "}
																		<a
																			href="/settings?tab=sms"
																			className="underline"
																		>
																			Twilio number not active
																		</a>
																		)
																	</span>
																)}
															</div>
														</div>
														<FormControl>
															<Switch
																checked={smsOnly || field.value}
																disabled={smsOnly || isTwilioNumberInactive}
																onCheckedChange={(checked) => {
																	if (isTwilioNumberInactive) return;

																	field.onChange(checked);
																	const newSteps = [...emailSteps];
																	newSteps[index].smsEnabled = checked;

																	// If enabling SMS and no messages exist, add an empty one
																	if (
																		checked &&
																		(!newSteps[index].smsMessages ||
																			newSteps[index].smsMessages.length === 0)
																	) {
																		newSteps[index].smsMessages = [
																			{
																				id: uuidv4(),
																				body: "",
																				order: 0,
																			},
																		];
																	}

																	setEmailSteps(newSteps);
																}}
															/>
														</FormControl>
													</FormItem>
												)}
											/>

											<SmsMessages
												form={form}
												index={index}
												smsEnabled={
													smsOnly || form.watch(`steps.${index}.smsEnabled`)
												}
											/>
										</>
									)}
								</div>
							</Card>
						</div>
					))}

					<Button
						type="button"
						variant="outline"
						className="w-full rounded-full border-dashed border-2 h-12 mt-4"
						onClick={addStep}
					>
						<PlusIcon className="mr-2 h-4 w-4" />
						{smsOnly
							? "Add Another Step to Sequence"
							: "Add Another Email to Sequence"}
					</Button>
				</div>
			</Card>

			{/* Email Preview Dialog */}
			{previewStep !== null && (
				<EmailPreviewDialog
					isOpen={previewStep !== null}
					onClose={() => setPreviewStep(null)}
					previewData={{
						subject: emailSteps[previewStep]?.subject || "",
						body: emailSteps[previewStep]?.body || "",
						senderName: form.watch("senderName") || "Sender Name",
						fromEmail:
							(form.watch("fromEmails") || [])[0] || "sender@example.com",
					}}
				/>
			)}
		</div>
	);
}
