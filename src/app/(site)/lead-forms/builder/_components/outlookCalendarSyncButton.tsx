"use client";

import { Button } from "@/components/ui/button";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { CalendarDays } from "lucide-react";
import { Response } from "@/interfaces/response";

interface OutlookCalendarConnection {
	isActive: boolean;
	email: string;
}

interface OutlookCalendarSyncButtonProps {
	onSync: (settings: {
		availableDays: number[];
		availableHours: {
			start: string;
			end: string;
		};
	}) => void;
}

export default function OutlookCalendarSyncButton({
	onSync,
}: OutlookCalendarSyncButtonProps) {
	const { toast } = useToast();

	const { data: calendarConnection } = useApiQuery<
		Response<OutlookCalendarConnection>
	>(["outlook-calendar"], "/settings/outlook-calendar");

	const { mutate: syncOutlookCalendar, isPending: isSyncing } = useApiMutation<
		Response<{
			availableDays: number[];
			availableHours: {
				start: string;
				end: string;
			};
			busyTimes: {
				start: string;
				end: string;
			}[];
		}>,
		{},
		{}
	>("/settings/outlook-calendar/availability", "GET", {
		onSuccess: (data) => {
			onSync({
				availableDays: data.data.availableDays,
				availableHours: {
					start: data.data.availableHours.start,
					end: data.data.availableHours.end,
				},
			});

			toast({
				title: "Calendar Synced",
				description: "Your availability has been updated from Outlook Calendar",
			});
		},
	});

	if (!calendarConnection?.data?.isActive) {
		return (
			<Button
				variant="outline"
				className="w-full"
				disabled
				type="button"
				icon={<CalendarDays className="h-4 w-4" />}
			>
				Connect Outlook Calendar to sync
			</Button>
		);
	}

	return (
		<div className="space-y-2">
			<Button
				variant="outline"
				className="w-full"
				type="button"
				onClick={() => syncOutlookCalendar({ params: {}, body: {} })}
				loading={isSyncing}
				icon={<CalendarDays className="h-4 w-4" />}
			>
				Sync with Outlook Calendar
			</Button>
			<p className="text-sm text-muted-foreground">
				Connected as: {calendarConnection.data.email}
			</p>
		</div>
	);
}
