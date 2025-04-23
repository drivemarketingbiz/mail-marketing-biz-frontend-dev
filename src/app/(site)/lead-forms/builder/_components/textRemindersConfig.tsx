"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	CardFooter,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
	Info,
	Plus,
	Trash2,
	Clock,
	MessageCircle,
	CalendarClock,
	Edit,
	Bell,
	Check,
	ChevronDown,
	User,
	Calendar,
	Clock as ClockIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
	DialogDescription,
	DialogClose,
} from "@/components/ui/dialog";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";

interface TextReminder {
	id: string;
	timing: {
		value: number;
		unit: "minutes" | "hours" | "days";
		type: "before";
	};
	message: string;
	enabled: boolean;
}

interface TextRemindersConfigProps {
	reminders: TextReminder[];
	onRemindersChange: (reminders: TextReminder[]) => void;
	hasCalendarElement: boolean;
}

export function TextRemindersConfig({
	reminders,
	onRemindersChange,
	hasCalendarElement,
}: TextRemindersConfigProps) {
	const [reminderDialog, setReminderDialog] = useState<{
		open: boolean;
		mode: "add" | "edit";
		reminder: TextReminder | null;
	}>({
		open: false,
		mode: "add",
		reminder: null,
	});

	const messageTextareaRef = useRef<HTMLTextAreaElement>(null);

	// Check if calendar element was removed and clear reminders
	useEffect(() => {
		if (!hasCalendarElement && reminders.length > 0) {
			// Calendar element was removed, clear all reminders
			onRemindersChange([]);
		}
	}, [hasCalendarElement, reminders.length, onRemindersChange]);

	// Helper function to insert variable at cursor position
	const insertVariable = (variable: string) => {
		if (!messageTextareaRef.current || !reminderDialog.reminder) return;

		const textarea = messageTextareaRef.current;
		const start = textarea.selectionStart;
		const end = textarea.selectionEnd;
		const text = reminderDialog.reminder.message;
		const newText = text.substring(0, start) + variable + text.substring(end);

		setReminderDialog({
			...reminderDialog,
			reminder: {
				...reminderDialog.reminder,
				message: newText,
			},
		});

		// Set focus back to textarea and position cursor after the inserted variable
		setTimeout(() => {
			textarea.focus();
			textarea.selectionStart = start + variable.length;
			textarea.selectionEnd = start + variable.length;
		}, 0);
	};

	// Helper function to create a new reminder template
	const createReminderTemplate = (): TextReminder => ({
		id: crypto.randomUUID(),
		timing: {
			value: 24,
			unit: "hours",
			type: "before",
		},
		message:
			"Reminder: You have an upcoming appointment on {date} at {time}. We're looking forward to speaking with you!",
		enabled: true,
	});

	// Helper function to add a new reminder
	const addReminder = (reminder: TextReminder) => {
		onRemindersChange([...reminders, reminder]);
	};

	// Helper function to update a specific reminder
	const updateReminder = (id: string, updates: Partial<TextReminder>) => {
		const updatedReminders = reminders.map((reminder) => {
			if (reminder.id === id) {
				return { ...reminder, ...updates };
			}
			return reminder;
		});
		onRemindersChange(updatedReminders);
	};

	// Helper function to remove a reminder
	const removeReminder = (id: string) => {
		const updatedReminders = reminders.filter((reminder) => reminder.id !== id);
		onRemindersChange(updatedReminders);
	};

	// Helper function to save reminder from dialog
	const saveReminder = (reminder: TextReminder) => {
		if (reminderDialog.mode === "add") {
			addReminder(reminder);
		} else {
			const updatedReminders = reminders.map((r) =>
				r.id === reminder.id ? reminder : r
			);
			onRemindersChange(updatedReminders);
		}
		setReminderDialog({ open: false, mode: "add", reminder: null });
	};

	// Helper function to get a human-readable timing description
	const getTimingDescription = (reminder: TextReminder): string => {
		return `${reminder.timing.value} ${reminder.timing.unit} before the appointment`;
	};

	if (!hasCalendarElement) {
		return null;
	}

	return (
		<div className="space-y-4">
			{reminders.length === 0 ? (
				<Card className="border-dashed bg-muted/30">
					<CardContent className="pt-6 pb-6 flex flex-col items-center justify-center text-center">
						<div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-3">
							<CalendarClock className="w-6 h-6 text-primary" />
						</div>
						<CardTitle className="text-base mb-1">
							No Reminders Configured
						</CardTitle>
						<CardDescription className="mb-4 max-w-md">
							Add text reminders to automatically send messages to leads before
							their scheduled appointments
						</CardDescription>
						<Button
							onClick={() =>
								setReminderDialog({
									open: true,
									mode: "add",
									reminder: createReminderTemplate(),
								})
							}
							variant="default"
							size="sm"
							className="gap-1"
							type="button"
						>
							<Plus size={16} />
							Add First Reminder
						</Button>
					</CardContent>
				</Card>
			) : (
				<div className="space-y-3">
					{reminders.map((reminder) => (
						<div
							key={reminder.id}
							className={cn(
								"bg-background rounded-lg border transition-all duration-200 hover:shadow-sm overflow-hidden",
								reminder.enabled
									? "border-gray-200"
									: "border-gray-100 bg-gray-50/50 opacity-80"
							)}
						>
							<div className="flex items-stretch">
								{/* Status indicator */}
								<div
									className={cn(
										"w-1.5 flex-shrink-0",
										reminder.enabled ? "bg-primary" : "bg-gray-300"
									)}
								/>

								<div className="flex-1 flex items-center p-3 sm:p-4 gap-4">
									{/* Timing information */}
									<div className="flex-1 min-w-0">
										<div className="flex items-center flex-wrap gap-2">
											<div className="flex items-center gap-2">
												<div
													className={cn(
														"h-8 w-8 rounded-full flex items-center justify-center",
														reminder.enabled
															? "bg-primary/10 text-primary"
															: "bg-gray-100 text-gray-500"
													)}
												>
													<Clock className="h-4 w-4" />
												</div>
												<div>
													<div className="font-medium text-sm line-clamp-1">
														{reminder.timing.value}{" "}
														{reminder.timing.unit.replace(/s$/, "")}
														{reminder.timing.value > 1 ? "s" : ""} before
													</div>
													<div className="text-xs text-muted-foreground mt-0.5 line-clamp-1 max-w-xs">
														{reminder.message}
													</div>
												</div>
											</div>

											{!reminder.enabled && (
												<Badge
													variant="outline"
													className="bg-gray-100 text-gray-500 border-gray-200 text-xs font-normal"
												>
													Disabled
												</Badge>
											)}
										</div>
									</div>

									{/* Controls */}
									<div className="flex items-center gap-1 sm:gap-2">
										<div className="flex items-center">
											<TooltipProvider>
												<Tooltip>
													<TooltipTrigger asChild>
														<Button
															variant="ghost"
															size="sm"
															onClick={() =>
																setReminderDialog({
																	open: true,
																	mode: "edit",
																	reminder: reminder,
																})
															}
															className="h-8 w-8 p-0 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10"
															type="button"
														>
															<Edit size={15} />
															<span className="sr-only">Edit reminder</span>
														</Button>
													</TooltipTrigger>
													<TooltipContent>
														<p className="text-xs">Edit reminder</p>
													</TooltipContent>
												</Tooltip>
											</TooltipProvider>

											<TooltipProvider>
												<Tooltip>
													<TooltipTrigger asChild>
														<Button
															variant="ghost"
															size="sm"
															onClick={() => removeReminder(reminder.id)}
															className="h-8 w-8 p-0 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10"
															type="button"
														>
															<Trash2 size={15} />
															<span className="sr-only">Delete reminder</span>
														</Button>
													</TooltipTrigger>
													<TooltipContent>
														<p className="text-xs">Delete reminder</p>
													</TooltipContent>
												</Tooltip>
											</TooltipProvider>
										</div>
									</div>
								</div>
							</div>
						</div>
					))}
				</div>
			)}

			{/* Add Reminder Button - Floating Style */}
			{reminders.length > 0 && (
				<div className="flex justify-center mt-6">
					<Button
						onClick={() =>
							setReminderDialog({
								open: true,
								mode: "add",
								reminder: createReminderTemplate(),
							})
						}
						variant="outline"
						size="sm"
						className="gap-2 shadow-sm px-4 py-2 h-9 bg-background border-primary/20 hover:border-primary/40 hover:bg-primary/5"
						type="button"
					>
						<Plus size={16} className="text-primary" />
						<span>Add Another Reminder</span>
					</Button>
				</div>
			)}

			{/* Reminder Dialog */}
			<Dialog
				open={reminderDialog.open}
				onOpenChange={(open) => setReminderDialog({ ...reminderDialog, open })}
			>
				<DialogContent className="sm:max-w-[550px]">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2 text-xl">
							{reminderDialog.mode === "add" ? (
								<>
									<Plus className="h-5 w-5 text-primary" />
									Add New Reminder
								</>
							) : (
								<>
									<Edit className="h-5 w-5 text-primary" />
									Edit Reminder
								</>
							)}
						</DialogTitle>
						<DialogDescription className="text-base">
							Configure when and what message will be sent to the lead.
						</DialogDescription>
					</DialogHeader>

					{reminderDialog.reminder && (
						<div className="space-y-6 pb-2">
							<div className="space-y-4">
								<div className="flex items-center gap-2 mb-1">
									<Clock className="h-5 w-5 text-primary" />
									<Label className="text-base font-medium">
										Reminder Timing
									</Label>
								</div>

								<div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border">
									<div className="space-y-2">
										<Label htmlFor="reminder-value" className="text-sm">
											Time
										</Label>
										<Input
											id="reminder-value"
											type="number"
											min="1"
											max="72"
											value={reminderDialog.reminder.timing.value}
											onChange={(e) =>
												setReminderDialog({
													...reminderDialog,
													reminder: {
														...reminderDialog.reminder!,
														timing: {
															...reminderDialog.reminder!.timing,
															value: parseInt(e.target.value) || 1,
														},
													},
												})
											}
											className="bg-background shadow-sm"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="reminder-unit" className="text-sm">
											Unit
										</Label>
										<Select
											value={reminderDialog.reminder.timing.unit}
											onValueChange={(value: "minutes" | "hours" | "days") =>
												setReminderDialog({
													...reminderDialog,
													reminder: {
														...reminderDialog.reminder!,
														timing: {
															...reminderDialog.reminder!.timing,
															unit: value,
														},
													},
												})
											}
										>
											<SelectTrigger
												id="reminder-unit"
												className="bg-background shadow-sm"
											>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="minutes">Minutes</SelectItem>
												<SelectItem value="hours">Hours</SelectItem>
												<SelectItem value="days">Days</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>

								<div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg border border-blue-100 dark:border-blue-900 flex gap-2">
									<Info className="h-5 w-5 text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5" />
									<div className="text-sm text-blue-700 dark:text-blue-300">
										This reminder will be sent{" "}
										<strong>
											{reminderDialog.reminder.timing.value}{" "}
											{reminderDialog.reminder.timing.unit}
										</strong>{" "}
										before the scheduled appointment time.
									</div>
								</div>
							</div>

							<Separator />

							<div className="space-y-4">
								<div className="flex items-center gap-2 mb-1">
									<MessageCircle className="h-5 w-5 text-primary" />
									<Label
										htmlFor="reminder-message"
										className="text-base font-medium"
									>
										Message Content
									</Label>
								</div>

								<div className="bg-muted/30 p-4 rounded-lg border space-y-3">
									<div className="flex items-center justify-between">
										<Label htmlFor="reminder-message" className="text-sm">
											SMS Text
										</Label>
										<span
											className={cn(
												"text-xs font-medium",
												reminderDialog.reminder.message.length > 150
													? "text-amber-500"
													: "text-muted-foreground"
											)}
										>
											{reminderDialog.reminder.message.length}/160 characters
										</span>
									</div>

									<div className="relative">
										<Textarea
											id="reminder-message"
											value={reminderDialog.reminder.message}
											onChange={(e) =>
												setReminderDialog({
													...reminderDialog,
													reminder: {
														...reminderDialog.reminder!,
														message: e.target.value,
													},
												})
											}
											rows={4}
											className="resize-none bg-background shadow-sm pr-20"
											placeholder="Enter the reminder message to be sent to the lead"
											maxLength={160}
											ref={messageTextareaRef}
										/>
										<div className="absolute right-2 bottom-2">
											<Popover>
												<PopoverTrigger asChild>
													<Button
														type="button"
														size="sm"
														variant="outline"
														className="h-8 gap-1 bg-background border-primary/20 hover:bg-primary/5 shadow-sm"
													>
														<span className="text-primary font-medium text-xs">
															Insert
														</span>
														<ChevronDown className="h-3 w-3 text-primary opacity-70" />
													</Button>
												</PopoverTrigger>
												<PopoverContent className="w-56 p-0" align="end">
													<div className="p-2 text-xs font-medium text-muted-foreground border-b">
														Insert dynamic content
													</div>
													<div className="p-1">
														<Button
															type="button"
															variant="ghost"
															size="sm"
															onClick={() => insertVariable("{name}")}
															className="w-full justify-start h-9 px-2 text-left font-normal"
														>
															<div className="flex items-center gap-2 w-full">
																<div className="bg-primary/10 p-1 rounded">
																	<User className="h-3 w-3 text-primary" />
																</div>
																<div className="flex-1">
																	<div className="text-sm">Lead's name</div>
																	<div className="text-xs text-muted-foreground font-mono">
																		{"{name}"}
																	</div>
																</div>
															</div>
														</Button>
														<Button
															type="button"
															variant="ghost"
															size="sm"
															onClick={() => insertVariable("{date}")}
															className="w-full justify-start h-9 px-2 text-left font-normal"
														>
															<div className="flex items-center gap-2 w-full">
																<div className="bg-primary/10 p-1 rounded">
																	<Calendar className="h-3 w-3 text-primary" />
																</div>
																<div className="flex-1">
																	<div className="text-sm">
																		Appointment date
																	</div>
																	<div className="text-xs text-muted-foreground font-mono">
																		{"{date}"}
																	</div>
																</div>
															</div>
														</Button>
														<Button
															type="button"
															variant="ghost"
															size="sm"
															onClick={() => insertVariable("{time}")}
															className="w-full justify-start h-9 px-2 text-left font-normal"
														>
															<div className="flex items-center gap-2 w-full">
																<div className="bg-primary/10 p-1 rounded">
																	<ClockIcon className="h-3 w-3 text-primary" />
																</div>
																<div className="flex-1">
																	<div className="text-sm">
																		Appointment time
																	</div>
																	<div className="text-xs text-muted-foreground font-mono">
																		{"{time}"}
																	</div>
																</div>
															</div>
														</Button>
													</div>
												</PopoverContent>
											</Popover>
										</div>
									</div>

									<div className="p-2 rounded bg-amber-50 text-amber-800 text-xs flex items-start gap-2">
										<Info className="h-3.5 w-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
										<div>
											<span className="font-medium">Tip:</span> Use the "Insert"
											button to add personalized appointment details to your
											message.
										</div>
									</div>
								</div>

								<div className="mt-2 p-3 bg-primary/5 rounded-lg border border-primary/10 flex items-center justify-between">
									<div className="flex items-center space-x-3">
										<Switch
											id="reminder-enabled"
											checked={reminderDialog.reminder.enabled}
											onCheckedChange={(checked) =>
												setReminderDialog({
													...reminderDialog,
													reminder: {
														...reminderDialog.reminder!,
														enabled: checked,
													},
												})
											}
										/>
										<div>
											<Label
												htmlFor="reminder-enabled"
												className="font-medium text-sm"
											>
												Reminder{" "}
												{reminderDialog.reminder.enabled
													? "Enabled"
													: "Disabled"}
											</Label>
											<p className="text-xs text-muted-foreground mt-0.5">
												{reminderDialog.reminder.enabled
													? "This reminder will be sent automatically"
													: "This reminder won't be sent until enabled"}
											</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					)}

					<DialogFooter className="gap-2 sm:gap-0 mt-4">
						<DialogClose asChild>
							<Button variant="outline" type="button">
								Cancel
							</Button>
						</DialogClose>
						<Button
							type="button"
							onClick={() =>
								reminderDialog.reminder && saveReminder(reminderDialog.reminder)
							}
							className="gap-2"
						>
							{reminderDialog.mode === "add" ? (
								<>
									<Plus className="h-4 w-4" />
									Add Reminder
								</>
							) : (
								<>
									<Check className="h-4 w-4" />
									Save Changes
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
