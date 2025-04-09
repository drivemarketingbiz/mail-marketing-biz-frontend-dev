import { useState, useEffect } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	format,
	addMinutes,
	parse,
	isWithinInterval,
	isSameDay,
} from "date-fns";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";

interface BlackoutDate {
	id: string;
	date: string;
	description: string;
}

interface BookingCalendarProps {
	config: {
		duration: number;
		availableDays: number[];
		availableHours: {
			start: string;
			end: string;
		};
		blackoutDates?: Date[];
	};
	onSelect: (date: Date) => void;
}

export function BookingCalendar({ config, onSelect }: BookingCalendarProps) {
	const [selectedDate, setSelectedDate] = useState<Date>();
	const [selectedTime, setSelectedTime] = useState<Date>();
	const [blackoutDates, setBlackoutDates] = useState<Date[]>(
		config.blackoutDates || []
	);

	// Fetch blackout dates from settings
	const { data: blackoutDatesResponse } = useApiQuery<Response<BlackoutDate[]>>(
		["blackout-dates-public"],
		"/settings/blackout-dates/public"
	);

	// Update blackout dates when API data is fetched
	useEffect(() => {
		if (blackoutDatesResponse?.data) {
			const dates = blackoutDatesResponse.data.map(
				(item) => new Date(item.date)
			);
			setBlackoutDates([...(config.blackoutDates || []), ...dates]);
		}
	}, [blackoutDatesResponse, config.blackoutDates]);

	const getAvailableTimeSlots = (date: Date) => {
		const slots: Date[] = [];
		const startTime = parse(config.availableHours.start, "HH:mm", date);
		const endTime = parse(config.availableHours.end, "HH:mm", date);

		let currentSlot = startTime;
		while (isWithinInterval(currentSlot, { start: startTime, end: endTime })) {
			slots.push(currentSlot);
			currentSlot = addMinutes(currentSlot, config.duration);
		}

		return slots;
	};

	// Check if a date is a blackout date
	const isBlackoutDate = (date: Date) => {
		return blackoutDates.some((blackoutDate) => isSameDay(blackoutDate, date));
	};

	return (
		<div className="flex gap-4">
			<div
				className={`rounded-md border transition-all duration-200 ${
					selectedDate ? "w-2/3" : "w-full"
				}`}
			>
				<Calendar
					mode="single"
					selected={selectedDate}
					onSelect={setSelectedDate}
					disabled={(date) => {
						const day = date.getDay();
						return (
							!config.availableDays.includes(day) ||
							date < new Date() ||
							date > new Date(Date.now() + 1000 * 60 * 60 * 24 * 90) ||
							isBlackoutDate(date)
						);
					}}
					className="h-full w-full flex"
					classNames={{
						months:
							"flex w-full flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 flex-1",
						month: "space-y-4 w-full flex flex-col",
						table: "w-full h-full border-collapse space-y-1",
						head_row: "",
						row: "w-full mt-2",
					}}
				/>
			</div>

			{selectedDate && (
				<div className="w-1/3 rounded-md border">
					<div className="p-3 border-b">
						<h3 className="font-medium">
							{format(selectedDate, "EEEE, MMMM d")}
						</h3>
					</div>
					<ScrollArea className="h-[300px]">
						<div className="p-4 space-y-2">
							{getAvailableTimeSlots(selectedDate).map((slot) => (
								<Button
									key={slot.toISOString()}
									variant={
										selectedTime?.getTime() === slot.getTime()
											? "default"
											: "outline"
									}
									className="w-full justify-start"
									type="button"
									onClick={(e) => {
										e.preventDefault();
										setSelectedTime(slot);
										onSelect(slot);
									}}
								>
									{format(slot, "h:mm a")}
								</Button>
							))}
						</div>
					</ScrollArea>
				</div>
			)}
		</div>
	);
}
