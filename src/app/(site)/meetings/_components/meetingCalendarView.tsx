"use client";

import { useState, useMemo } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isSameDay } from "date-fns";
import {
	CalendarIcon,
	Clock,
	Mail,
	Phone,
	Ban,
	Plus,
	X,
	Settings,
} from "lucide-react";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { cn } from "@/lib/utils";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";

interface Meeting {
	id: string;
	formId: string;
	submittedAt: string;
	scheduledTime: string;
	contact: {
		name: string;
		email: string;
		phone: string;
	};
	allFields: Record<
		string,
		{ type: string; value: string | string[] | boolean | number }
	>;
}

interface BlackoutDate {
	id: string;
	date: string;
	description: string;
}

interface MeetingCalendarViewProps {
	meetings: Meeting[];
	isLoading: boolean;
}

export function MeetingCalendarView({
	meetings,
	isLoading,
}: MeetingCalendarViewProps) {
	const [selectedDate, setSelectedDate] = useState<Date>(new Date());
	const [viewMode, setViewMode] = useState<"month" | "week">("month");
	const [isAvailabilityDialogOpen, setIsAvailabilityDialogOpen] =
		useState(false);
	const [selectedBlackoutDate, setSelectedBlackoutDate] = useState<
		Date | undefined
	>(undefined);
	const [blackoutDescription, setBlackoutDescription] = useState<string>("");
	const [isAddingBlackout, setIsAddingBlackout] = useState<boolean>(false);

	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const { data: blackoutDatesResponse, refetch: refetchBlackoutDates } =
		useApiQuery<Response<BlackoutDate[]>>(
			["blackout-dates"],
			"/settings/blackout-dates"
		);

	const blackoutDates = blackoutDatesResponse?.data || [];

	const { mutate: addBlackoutDate, isPending: isAddingBlackoutDate } =
		useApiMutation("/settings/blackout-dates", "POST", {
			onSuccess: () => {
				toast({
					title: "Blackout date added",
					description: "The blackout date has been added successfully.",
				});
				refetchBlackoutDates();
				setSelectedBlackoutDate(undefined);
				setBlackoutDescription("");
				setIsAddingBlackout(false);
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const { mutate: deleteBlackoutDate, isPending: isDeletingBlackoutDate } =
		useApiMutation<{}, {}, { id: string }>(
			(params) => `/settings/blackout-dates/${params.id}`,
			"DELETE",
			{
				onSuccess: () => {
					toast({
						title: "Blackout date removed",
						description: "The blackout date has been removed successfully.",
					});
					refetchBlackoutDates();
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const handleAddBlackoutDate = () => {
		if (!selectedBlackoutDate) {
			toast({
				title: "Select a date",
				description: "Please select a date to block out.",
				variant: "destructive",
			});
			return;
		}

		addBlackoutDate({
			params: {},
			body: {
				date: selectedBlackoutDate.toISOString(),
				description: blackoutDescription.trim() || "Unavailable",
			},
		});
	};

	const handleDeleteBlackoutDate = (id: string) => {
		deleteBlackoutDate({
			params: { id },
			body: {},
		});
	};

	const getMeetingsForDate = (date: Date) => {
		return meetings.filter((meeting) =>
			isSameDay(new Date(meeting.scheduledTime), date)
		);
	};

	const meetingDates = useMemo(() => {
		return meetings.map((meeting) => new Date(meeting.scheduledTime));
	}, [meetings]);

	const blackoutDatesList = useMemo(() => {
		return blackoutDates.map((blackout) => new Date(blackout.date));
	}, [blackoutDates]);

	const isBlackoutDate = (date: Date) => {
		return blackoutDates.some((blackout) =>
			isSameDay(new Date(blackout.date), date)
		);
	};

	const getBlackoutDateForDate = (date: Date) => {
		return blackoutDates.find((blackout) =>
			isSameDay(new Date(blackout.date), date)
		);
	};

	const selectedDateMeetings = getMeetingsForDate(selectedDate);

	const getMeetingStatus = (scheduledTime: string) => {
		const meetingDate = new Date(scheduledTime);
		const now = new Date();

		if (meetingDate < now) {
			return "completed";
		} else {
			if (
				meetingDate.getDate() === now.getDate() &&
				meetingDate.getMonth() === now.getMonth() &&
				meetingDate.getFullYear() === now.getFullYear()
			) {
				return "today";
			}
			return "upcoming";
		}
	};

	const DayContent = ({ date }: { date: Date }) => {
		const dayMeetings = getMeetingsForDate(date);
		const meetingCount = dayMeetings.length;
		const isBlackout = isBlackoutDate(date);

		return (
			<div className="relative w-full h-full flex items-center justify-center">
				<span>{date.getDate()}</span>
				{meetingCount > 0 && (
					<div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
						{meetingCount}
					</div>
				)}
				{isBlackout && (
					<div className="absolute -top-1 -left-1 bg-destructive text-destructive-foreground rounded-full h-4 w-4 flex items-center justify-center">
						<Ban className="h-2.5 w-2.5" />
					</div>
				)}
			</div>
		);
	};

	if (isLoading) {
		return (
			<div className="w-full">
				<div className="flex items-center justify-between mb-6">
					<Skeleton className="h-6 w-40" />
					<div className="flex gap-2">
						<Skeleton className="h-8 w-20" />
						<Skeleton className="h-8 w-20" />
					</div>
				</div>
				<div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
					<div className="xl:col-span-3">
						<Skeleton className="h-96 w-full rounded-lg" />
					</div>
					<div className="space-y-4">
						{Array.from({ length: 3 }).map((_, index) => (
							<Skeleton key={index} className="h-20 w-full rounded-lg" />
						))}
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="w-full">
			<Card className="w-full">
				<div className="p-6">
					<div className="flex items-center justify-between mb-6">
						<div className="flex items-center gap-3">
							<CalendarIcon className="h-5 w-5 text-primary" />
							<h3 className="text-lg font-semibold">Meeting Calendar</h3>
						</div>
						<div className="flex items-center gap-2">
							<Dialog
								open={isAvailabilityDialogOpen}
								onOpenChange={setIsAvailabilityDialogOpen}
							>
								<DialogTrigger asChild>
									<Button variant="outline" size="sm" className="gap-2">
										<Settings className="h-4 w-4" />
										Availability Settings
									</Button>
								</DialogTrigger>

								<DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
									<DialogHeader>
										<DialogTitle className="flex items-center gap-2">
											<Settings className="h-5 w-5" />
											Availability Settings
										</DialogTitle>
										<DialogDescription>
											Manage your availability by setting blackout dates when
											you're unavailable for bookings.
										</DialogDescription>
									</DialogHeader>

									<div className="space-y-6 mt-6">
										{isAddingBlackout ? (
											<div className="bg-muted/30 rounded-lg border p-4 space-y-4">
												<div className="flex justify-between items-center">
													<h3 className="font-medium text-sm flex items-center gap-2">
														<CalendarIcon className="h-4 w-4 text-primary" />
														Add Blackout Date
													</h3>
													<Button
														variant="ghost"
														size="icon"
														onClick={() => {
															setIsAddingBlackout(false);
															setSelectedBlackoutDate(undefined);
															setBlackoutDescription("");
														}}
													>
														<X className="h-4 w-4" />
													</Button>
												</div>

												<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
													<div className="space-y-2">
														<Label htmlFor="blackout-date">Select Date</Label>
														<Popover>
															<PopoverTrigger asChild>
																<Button
																	variant="outline"
																	className={cn(
																		"w-full justify-start text-left font-normal rounded-md h-12",
																		!selectedBlackoutDate &&
																			"text-muted-foreground"
																	)}
																>
																	<CalendarIcon className="mr-2 h-4 w-4" />
																	{selectedBlackoutDate ? (
																		format(selectedBlackoutDate, "PPP")
																	) : (
																		<span>Pick a date</span>
																	)}
																</Button>
															</PopoverTrigger>
															<PopoverContent className="w-auto p-0">
																<Calendar
																	mode="single"
																	selected={selectedBlackoutDate}
																	onSelect={setSelectedBlackoutDate}
																	initialFocus
																	disabled={(date) => date < new Date()}
																/>
															</PopoverContent>
														</Popover>
													</div>

													<div className="space-y-2">
														<Label htmlFor="blackout-description">
															Description (Optional)
														</Label>
														<Input
															id="blackout-description"
															placeholder="Unavailable, Holiday, etc."
															value={blackoutDescription}
															onChange={(e) =>
																setBlackoutDescription(e.target.value)
															}
														/>
													</div>
												</div>

												<Button
													onClick={handleAddBlackoutDate}
													disabled={
														!selectedBlackoutDate || isAddingBlackoutDate
													}
													className="mt-2 w-full sm:w-auto ml-auto"
												>
													{isAddingBlackoutDate
														? "Adding..."
														: "Add Blackout Date"}
												</Button>
											</div>
										) : (
											<Button
												variant="outline"
												className="flex items-center gap-2 w-full hover:bg-muted/30 transition-colors"
												onClick={() => setIsAddingBlackout(true)}
											>
												<Plus className="h-4 w-4" />
												Add Blackout Date
											</Button>
										)}

										{blackoutDates.length > 0 && (
											<div className="space-y-3">
												<div className="flex items-center justify-between">
													<h3 className="font-medium text-sm flex items-center gap-2">
														<Ban className="h-4 w-4 text-destructive" />
														Your Blackout Dates
													</h3>
													<Badge variant="outline" className="bg-muted/30">
														{blackoutDates.length}{" "}
														{blackoutDates.length === 1 ? "date" : "dates"}
													</Badge>
												</div>

												<div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto">
													{blackoutDates
														.sort(
															(a, b) =>
																new Date(a.date).getTime() -
																new Date(b.date).getTime()
														)
														.map((blackoutDate) => (
															<div
																key={blackoutDate.id}
																className="flex items-center justify-between p-3 bg-muted/10 hover:bg-muted/20 rounded-lg border transition-colors"
															>
																<div className="flex items-center gap-3">
																	<div className="p-2 rounded-md bg-destructive/10">
																		<Ban className="h-4 w-4 text-destructive" />
																	</div>
																	<div>
																		<p className="font-medium text-sm">
																			{format(
																				new Date(blackoutDate.date),
																				"PPP"
																			)}
																		</p>
																		<p className="text-xs text-muted-foreground">
																			{blackoutDate.description}
																		</p>
																	</div>
																</div>
																<Button
																	variant="ghost"
																	size="sm"
																	className="text-destructive hover:text-destructive hover:bg-destructive/10"
																	onClick={() =>
																		handleDeleteBlackoutDate(blackoutDate.id)
																	}
																	disabled={isDeletingBlackoutDate}
																>
																	<X className="h-4 w-4" />
																</Button>
															</div>
														))}
												</div>
											</div>
										)}

										{blackoutDates.length === 0 && !isAddingBlackout && (
											<div className="text-center py-6 bg-muted/20 rounded-lg border-2 border-dashed">
												<Ban className="mx-auto h-8 w-8 text-muted-foreground/50 mb-2" />
												<p className="text-sm text-muted-foreground">
													No blackout dates set
												</p>
												<p className="text-xs text-muted-foreground mt-1">
													Add dates you want to make unavailable on all your
													forms
												</p>
											</div>
										)}
									</div>
								</DialogContent>
							</Dialog>
							<Button
								variant={viewMode === "month" ? "default" : "outline"}
								size="sm"
								onClick={() => setViewMode("month")}
							>
								Month
							</Button>
							<Button
								variant={viewMode === "week" ? "default" : "outline"}
								size="sm"
								onClick={() => setViewMode("week")}
							>
								Week
							</Button>
						</div>
					</div>

					<div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
						<div className="xl:col-span-3">
							<Calendar
								mode="single"
								selected={selectedDate}
								onSelect={(date) => date && setSelectedDate(date)}
								className="rounded-2xl border w-full h-[370px]"
								classNames={{
									months:
										"flex w-full flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 flex-1",
									month: "space-y-4 w-full flex flex-col flex-1",
									table: "w-full h-full border-collapse space-y-1",
									head_row: "flex w-full",
									head_cell:
										"text-muted-foreground rounded-md w-full font-normal text-[0.8rem] flex-1 text-center",
									row: "flex w-full mt-2",
									cell: "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 flex-1 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md",
									day: "h-12 w-full p-0 font-normal aria-selected:opacity-100 hover:bg-accent hover:text-accent-foreground rounded-md transition-colors",
									day_selected:
										"bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
									day_today: "bg-accent text-accent-foreground",
									day_outside:
										"text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-30",
									day_disabled: "text-muted-foreground opacity-50",
									day_range_middle:
										"aria-selected:bg-accent aria-selected:text-accent-foreground",
									day_hidden: "invisible",
								}}
								modifiers={{
									hasBookings: meetingDates,
									blackoutDate: blackoutDatesList,
								}}
								modifiersStyles={{
									hasBookings: {
										backgroundColor: "var(--primary)",
										color: "var(--primary-foreground)",
										borderRadius: "6px",
									},
									blackoutDate: {
										backgroundColor: "var(--destructive)",
										color: "var(--destructive-foreground)",
										borderRadius: "6px",
										opacity: "0.8",
									},
								}}
								components={{
									DayContent: ({ date }) => <DayContent date={date} />,
								}}
							/>

							<div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
								<div className="flex items-center gap-2">
									<div className="w-3 h-3 bg-primary rounded-full"></div>
									<span>Has meetings</span>
								</div>
								<div className="flex items-center gap-2">
									<div className="w-3 h-3 bg-destructive rounded-full"></div>
									<span>Blackout dates</span>
								</div>
								<div className="flex items-center gap-2">
									<div className="w-3 h-3 bg-muted rounded-full border"></div>
									<span>Available</span>
								</div>
							</div>
						</div>

						<div className="xl:col-span-1">
							<Card className="h-[370px]">
								<div className="p-4">
									<div className="flex items-center flex-col gap-2 justify-between mb-4">
										<h4 className="font-medium text-sm">
											{format(selectedDate, "EEEE, MMMM d")}
										</h4>
										<div className="flex items-center gap-2">
											<Badge variant="outline" className="text-xs">
												{selectedDateMeetings.length} meeting
												{selectedDateMeetings.length !== 1 ? "s" : ""}
											</Badge>
											{isBlackoutDate(selectedDate) && (
												<Badge variant="destructive" className="text-xs gap-1">
													<Ban className="h-3 w-3" />
													Blackout
												</Badge>
											)}
										</div>
									</div>

									<ScrollArea className="h-[300px]">
										{isBlackoutDate(selectedDate) && (
											<div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
												<div className="flex items-center gap-2 mb-2">
													<Ban className="h-4 w-4 text-destructive" />
													<span className="font-medium text-sm text-destructive">
														Blackout Date
													</span>
												</div>
												<p className="text-sm text-muted-foreground">
													{getBlackoutDateForDate(selectedDate)?.description ||
														"Unavailable"}
												</p>
											</div>
										)}

										{selectedDateMeetings.length === 0 &&
										!isBlackoutDate(selectedDate) ? (
											<div className="text-center py-8">
												<CalendarIcon className="mx-auto h-8 w-8 text-muted-foreground opacity-50 mb-2" />
												<p className="text-sm text-muted-foreground">
													No meetings scheduled for this day
												</p>
											</div>
										) : selectedDateMeetings.length > 0 ? (
											<div className="space-y-3">
												{selectedDateMeetings
													.sort(
														(a, b) =>
															new Date(a.scheduledTime).getTime() -
															new Date(b.scheduledTime).getTime()
													)
													.map((meeting) => {
														const status = getMeetingStatus(
															meeting.scheduledTime
														);

														return (
															<Card key={meeting.id} className="p-3">
																<div className="space-y-2">
																	<div className="flex items-start justify-between">
																		<div className="space-y-1">
																			<Badge
																				variant={
																					status === "completed"
																						? "outline"
																						: status === "today"
																						? "destructive"
																						: "default"
																				}
																				className="text-xs"
																			>
																				{status === "completed"
																					? "Completed"
																					: status === "today"
																					? "Today"
																					: "Upcoming"}
																			</Badge>
																			<h5 className="font-medium text-sm">
																				{meeting.contact.name}
																			</h5>
																		</div>
																		<div className="text-right">
																			<div className="flex items-center gap-1 text-sm text-muted-foreground">
																				<Clock className="h-3 w-3" />
																				{format(
																					new Date(meeting.scheduledTime),
																					"h:mm a"
																				)}
																			</div>
																		</div>
																	</div>

																	<div className="space-y-1">
																		{meeting.contact.email && (
																			<div className="flex items-center gap-2 text-xs text-muted-foreground">
																				<Mail className="h-3 w-3" />
																				<span className="truncate">
																					{meeting.contact.email}
																				</span>
																			</div>
																		)}
																		{meeting.contact.phone && (
																			<div className="flex items-center gap-2 text-xs text-muted-foreground">
																				<Phone className="h-3 w-3" />
																				<span>{meeting.contact.phone}</span>
																			</div>
																		)}
																	</div>

																	<div className="text-xs text-muted-foreground pt-2 border-t">
																		Form submitted:{" "}
																		{format(
																			new Date(meeting.submittedAt),
																			"MMM d, h:mm a"
																		)}
																	</div>
																</div>
															</Card>
														);
													})}
											</div>
										) : null}
									</ScrollArea>
								</div>
							</Card>
						</div>
					</div>
				</div>
			</Card>
		</div>
	);
}
