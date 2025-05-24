import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
	CalendarIcon,
	ClockIcon,
	Zap,
	Calendar as CalendarFull,
} from "lucide-react";
import { format } from "date-fns";
import { UseFormReturn } from "react-hook-form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState, useEffect } from "react";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { User } from "@/lib/getCurrentUser";

interface ScheduleSettingsProps {
	form: UseFormReturn<any>;
}

export function ScheduleSettings({ form }: ScheduleSettingsProps) {
	const scheduleType = form.watch("scheduleType");
	const { data: userData } = useApiQuery<Response<User>>(["user"], "/users/me");
	const userTimezone =
		userData?.data?.timezone ||
		Intl.DateTimeFormat().resolvedOptions().timeZone;

	// For better time selection
	const [hours, setHours] = useState<string>("");
	const [minutes, setMinutes] = useState<string>("");
	const [period, setPeriod] = useState<"AM" | "PM">("AM");

	// Generate hours and minutes options
	const hoursOptions = Array.from({ length: 12 }, (_, i) =>
		(i === 0 ? 12 : i).toString().padStart(2, "0")
	);

	const minutesOptions = Array.from({ length: 12 }, (_, i) =>
		(i * 5).toString().padStart(2, "0")
	);

	// Update form when time components change
	useEffect(() => {
		if (hours && minutes) {
			let hour24 = parseInt(hours);

			// Convert to 24-hour format
			if (period === "PM" && hour24 < 12) {
				hour24 += 12;
			} else if (period === "AM" && hour24 === 12) {
				hour24 = 0;
			}

			const timeString = `${hour24.toString().padStart(2, "0")}:${minutes}`;
			form.setValue("scheduleDate.time", timeString);
		}
	}, [hours, minutes, period, form]);

	// Initialize time components from form value
	useEffect(() => {
		const timeValue = form.watch("scheduleDate.time");
		if (timeValue) {
			const [hourStr, minuteStr] = timeValue.split(":");
			const hour = parseInt(hourStr);

			// Convert from 24-hour to 12-hour format
			if (hour === 0) {
				setHours("12");
				setPeriod("AM");
			} else if (hour < 12) {
				setHours(hour.toString().padStart(2, "0"));
				setPeriod("AM");
			} else if (hour === 12) {
				setHours("12");
				setPeriod("PM");
			} else {
				setHours((hour - 12).toString().padStart(2, "0"));
				setPeriod("PM");
			}

			setMinutes(minuteStr);
		}
	}, [form.watch("scheduleDate.time")]);

	return (
		<Card className="p-6 rounded-2xl">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Schedule Settings</h3>
					<p className="text-sm text-muted-foreground">
						Configure when to send your campaign
					</p>
				</div>
				<div className="h-12 w-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
					<CalendarFull className="h-6 w-6" />
				</div>
			</div>

			<div className="space-y-6">
				<FormField
					control={form.control}
					name="scheduleType"
					render={({ field }) => (
						<FormItem className="space-y-4">
							<FormLabel className="text-base">When to send</FormLabel>
							<RadioGroup
								onValueChange={field.onChange}
								defaultValue={field.value}
								className="grid grid-cols-1 gap-4"
							>
								<FormItem>
									<FormControl>
										<div
											className={cn(
												"flex items-start space-x-3 space-y-0 rounded-xl border p-4 cursor-pointer transition-all",
												field.value === "immediate"
													? "border-blue-500 bg-blue-50"
													: "hover:border-blue-200"
											)}
											onClick={() => field.onChange("immediate")}
										>
											<RadioGroupItem
												value="immediate"
												id="immediate"
												className="mt-1"
											/>
											<div className="space-y-1.5">
												<label
													htmlFor="immediate"
													className="font-medium cursor-pointer flex items-center gap-2"
												>
													<Zap className="h-4 w-4 text-blue-500" />
													Send Immediately
												</label>
												<FormDescription>
													Start sending as soon as the campaign is created
												</FormDescription>
											</div>
										</div>
									</FormControl>
								</FormItem>
								<FormItem>
									<FormControl>
										<div
											className={cn(
												"flex items-start space-x-3 space-y-0 rounded-xl border p-4 cursor-pointer transition-all",
												field.value === "scheduled"
													? "border-blue-500 bg-blue-50"
													: "hover:border-blue-200"
											)}
											onClick={() => field.onChange("scheduled")}
										>
											<RadioGroupItem
												value="scheduled"
												id="scheduled"
												className="mt-1"
											/>
											<div className="space-y-1.5">
												<label
													htmlFor="scheduled"
													className="font-medium cursor-pointer flex items-center gap-2"
												>
													<CalendarIcon className="h-4 w-4 text-blue-500" />
													Schedule for Later
												</label>
												<FormDescription>
													Set a specific date and time to start the campaign
												</FormDescription>
											</div>
										</div>
									</FormControl>
								</FormItem>
							</RadioGroup>
							<FormMessage />
						</FormItem>
					)}
				/>

				{scheduleType === "immediate" ? (
					<FormField
						control={form.control}
						name="dailyLimit"
						render={({ field }) => (
							<FormItem className="bg-blue-50 rounded-xl p-5 border border-blue-100">
								<div className="flex items-center gap-2 mb-2">
									<Zap className="h-5 w-5 text-blue-500" />
									<FormLabel className="text-base !m-0 font-medium">
										Daily Sending Limit
									</FormLabel>
								</div>
								<FormDescription className="mb-4">
									Maximum number of emails to send per day to avoid overwhelming
									recipients
								</FormDescription>

								<div className="space-y-5">
									<div className="flex items-center gap-3">
										<div className="relative flex-1">
											<input
												type="range"
												min="5"
												max="500"
												step="5"
												value={field.value || 10}
												onChange={(e) => field.onChange(Number(e.target.value))}
												className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
												style={{
													background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${Math.min(
														100,
														((field.value || 10) / 500) * 100
													)}%, #bfdbfe ${Math.min(
														100,
														((field.value || 10) / 500) * 100
													)}%, #bfdbfe 100%)`,
												}}
											/>
										</div>

										<div className="w-24">
											<FormControl>
												<Input
													type="number"
													min="5"
													max="500"
													className="rounded-lg border-2 text-center font-medium h-11"
													{...field}
													onChange={(e) =>
														field.onChange(
															e.target.value ? Number(e.target.value) : 10
														)
													}
												/>
											</FormControl>
										</div>
									</div>

									<div className="flex justify-between text-sm text-muted-foreground px-1">
										<span>5</span>
										<span>100</span>
										<span>250</span>
										<span>500</span>
									</div>

									<div className="bg-background p-3 rounded-lg border border-blue-100">
										<div className="flex items-center justify-between">
											<p className="text-sm font-medium text-blue-700 flex items-center gap-2">
												<Zap className="h-4 w-4" />
												Sending Rate
											</p>
											<p className="text-sm font-medium">
												{field.value || 10} emails/day
											</p>
										</div>
										<p className="text-xs text-muted-foreground mt-1">
											{field.value && field.value > 0
												? `Approximately ${Math.ceil(
														1000 / field.value
												  )} days to send to 1,000 recipients`
												: "Please set a daily limit greater than 0"}
										</p>
									</div>
								</div>

								<FormMessage />
							</FormItem>
						)}
					/>
				) : (
					<div className="bg-blue-50 rounded-xl p-5 border border-blue-100 space-y-5">
						<div className="flex items-center gap-2">
							<CalendarFull className="h-5 w-5 text-blue-500" />
							<h4 className="text-base font-medium">Schedule Details</h4>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
							<FormField
								control={form.control}
								name="scheduleDate.date"
								render={({ field }) => (
									<FormItem className="flex flex-col">
										<div className="flex items-center gap-2 mb-1.5">
											<CalendarIcon className="h-4 w-4 text-muted-foreground" />
											<FormLabel className="!m-0">Start Date</FormLabel>
										</div>
										<Popover>
											<PopoverTrigger asChild>
												<FormControl>
													<Button
														variant={"outline"}
														className={cn(
															"w-full pl-3 text-left font-normal border-2 h-11 rounded-lg",
															!field.value && "text-muted-foreground",
															field.value && "border-blue-200 bg-background"
														)}
													>
														{field.value ? (
															format(field.value, "EEEE, MMMM d, yyyy")
														) : (
															<span>Select a date</span>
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
														date < new Date(new Date().setHours(0, 0, 0, 0))
													}
													initialFocus
													className="rounded-md border"
												/>
											</PopoverContent>
										</Popover>
										<FormDescription className="text-xs mt-1.5">
											Choose the date when your campaign will start sending
										</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="scheduleDate.time"
								render={({ field }) => (
									<FormItem>
										<div className="flex items-center gap-2 mb-1.5">
											<ClockIcon className="h-4 w-4 text-muted-foreground" />
											<FormLabel className="!m-0">Start Time</FormLabel>
										</div>

										<div className="flex gap-2 items-center">
											<Select value={hours} onValueChange={setHours}>
												<FormControl>
													<SelectTrigger
														className={cn(
															"w-[80px] rounded-lg border-2",
															hours && "border-blue-200 bg-background"
														)}
													>
														<SelectValue placeholder="Hour" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													{hoursOptions.map((hour) => (
														<SelectItem key={hour} value={hour}>
															{hour}
														</SelectItem>
													))}
												</SelectContent>
											</Select>

											<span className="text-lg">:</span>

											<Select value={minutes} onValueChange={setMinutes}>
												<FormControl>
													<SelectTrigger
														className={cn(
															"w-[80px] rounded-lg border-2",
															minutes && "border-blue-200 bg-background"
														)}
													>
														<SelectValue placeholder="Min" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													{minutesOptions.map((minute) => (
														<SelectItem key={minute} value={minute}>
															{minute}
														</SelectItem>
													))}
												</SelectContent>
											</Select>

											<Select
												value={period}
												onValueChange={(value) =>
													setPeriod(value as "AM" | "PM")
												}
											>
												<FormControl>
													<SelectTrigger
														className={cn(
															"w-[80px] rounded-lg border-2",
															period && "border-blue-200 bg-background"
														)}
													>
														<SelectValue placeholder="AM/PM" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													<SelectItem value="AM">AM</SelectItem>
													<SelectItem value="PM">PM</SelectItem>
												</SelectContent>
											</Select>

											<input type="hidden" {...field} />
										</div>

										<FormDescription className="text-xs mt-1.5">
											Set the time in your timezone ({userTimezone})
										</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						{form.watch("scheduleDate.date") &&
							form.watch("scheduleDate.time") && (
								<div className="bg-background p-3 rounded-lg border border-blue-100 mt-4">
									<p className="text-sm font-medium text-blue-700 flex items-center gap-2">
										<Zap className="h-4 w-4" />
										Campaign will start on:
									</p>
									<p className="text-sm mt-1">
										{form.watch("scheduleDate.date") &&
										form.watch("scheduleDate.time") ? (
											<>
												{format(
													form.watch("scheduleDate.date"),
													"EEEE, MMMM d, yyyy"
												)}{" "}
												{hours}:{minutes} {period}
											</>
										) : (
											"Date and time not set"
										)}
									</p>
								</div>
							)}
					</div>
				)}
			</div>
		</Card>
	);
}
