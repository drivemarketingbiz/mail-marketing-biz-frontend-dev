"use client";

import { useState, useMemo } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isSameDay } from "date-fns";
import { CalendarIcon, Clock, Mail, Phone } from "lucide-react";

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

	// Get meetings for a specific date
	const getMeetingsForDate = (date: Date) => {
		return meetings.filter((meeting) =>
			isSameDay(new Date(meeting.scheduledTime), date)
		);
	};

	// Get all dates that have meetings for calendar highlighting
	const meetingDates = useMemo(() => {
		return meetings.map((meeting) => new Date(meeting.scheduledTime));
	}, [meetings]);

	// Get meetings for the selected date
	const selectedDateMeetings = getMeetingsForDate(selectedDate);

	// Get meeting status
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

	// Custom day content to show meeting indicators
	const DayContent = ({ date }: { date: Date }) => {
		const dayMeetings = getMeetingsForDate(date);
		const meetingCount = dayMeetings.length;

		return (
			<div className="relative w-full h-full flex items-center justify-center">
				<span>{date.getDate()}</span>
				{meetingCount > 0 && (
					<div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
						{meetingCount}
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

					<div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
						<div className="xl:col-span-3">
							<Calendar
								mode="single"
								selected={selectedDate}
								onSelect={(date) => date && setSelectedDate(date)}
								className="rounded-lg border w-full"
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
								}}
								modifiersStyles={{
									hasBookings: {
										backgroundColor: "var(--primary)",
										color: "var(--primary-foreground)",
										borderRadius: "6px",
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
									<div className="w-3 h-3 bg-muted rounded-full border"></div>
									<span>No meetings</span>
								</div>
							</div>
						</div>

						<div className="xl:col-span-1">
							<Card className="h-fit">
								<div className="p-4">
									<div className="flex items-center justify-between mb-4">
										<h4 className="font-medium text-sm">
											{format(selectedDate, "EEEE, MMMM d")}
										</h4>
										<Badge variant="outline" className="text-xs">
											{selectedDateMeetings.length} meeting
											{selectedDateMeetings.length !== 1 ? "s" : ""}
										</Badge>
									</div>

									<ScrollArea className="h-[300px]">
										{selectedDateMeetings.length === 0 ? (
											<div className="text-center py-8">
												<CalendarIcon className="mx-auto h-8 w-8 text-muted-foreground opacity-50 mb-2" />
												<p className="text-sm text-muted-foreground">
													No meetings scheduled for this day
												</p>
											</div>
										) : (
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
										)}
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
