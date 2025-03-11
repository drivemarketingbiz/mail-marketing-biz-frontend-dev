import { Button } from "@/components/ui/button";
import {
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { VariableSelector } from "@/components/variable-selector";
import { UseFormReturn } from "react-hook-form";
import { X } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useEffect } from "react";

interface SmsMessage {
	id: string;
	body: string;
	order: number;
}

interface SmsMessagesProps {
	form: UseFormReturn<any>;
	index: number;
	smsEnabled: boolean;
}

export function SmsMessages({ form, index, smsEnabled }: SmsMessagesProps) {
	// Add a default message if none exists and SMS is enabled
	useEffect(() => {
		if (smsEnabled) {
			const currentMessages =
				form.getValues(`steps.${index}.smsMessages`) || [];
			if (currentMessages.length === 0) {
				form.setValue(`steps.${index}.smsMessages`, [
					{
						id: uuidv4(),
						body: "",
						order: 0,
					},
				]);
			}
		}
	}, [form, index, smsEnabled]);

	if (!smsEnabled) return null;

	return (
		<div className="space-y-4 mt-4 border-t pt-4">
			<div className="flex items-center justify-between">
				<FormLabel>SMS Messages</FormLabel>
				{(form.watch(`steps.${index}.smsMessages`) || []).length < 3 && (
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={() => {
							const currentMessages =
								form.getValues(`steps.${index}.smsMessages`) || [];
							form.setValue(`steps.${index}.smsMessages`, [
								...currentMessages,
								{
									id: uuidv4(),
									body: "",
									order: currentMessages.length,
								},
							]);
						}}
					>
						Add Message
					</Button>
				)}
			</div>

			{(form.watch(`steps.${index}.smsMessages`) || []).map(
				(message: SmsMessage, messageIndex: number) => (
					<div key={message.id} className="space-y-2 border rounded-lg p-4">
						<div className="flex items-center justify-between">
							<FormLabel className="!m-0">Message {messageIndex + 1}</FormLabel>
							{messageIndex > 0 && (
								<Button
									type="button"
									variant="ghost"
									size="sm"
									className="h-8 w-8 p-0"
									onClick={() => {
										const currentMessages =
											form.getValues(`steps.${index}.smsMessages`) || [];
										form.setValue(
											`steps.${index}.smsMessages`,
											currentMessages.filter(
												(_: any, i: number) => i !== messageIndex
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
													const textarea = document.querySelector(
														`[data-sms-id="step-${index}-message-${messageIndex}"]`
													) as HTMLTextAreaElement;

													if (textarea) {
														const start = textarea.selectionStart;
														const end = textarea.selectionEnd;
														const newValue =
															textarea.value.substring(0, start) +
															variable +
															textarea.value.substring(end);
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
											{...field}
										/>
									</FormControl>
									<FormDescription>
										{field.value?.length || 0}/160 characters
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
				)
			)}
		</div>
	);
}
