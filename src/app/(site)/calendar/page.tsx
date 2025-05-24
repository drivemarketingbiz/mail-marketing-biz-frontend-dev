"use client";

import { Calendar, Settings, Link } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { PermissionGuard } from "@/components/permissionGuard";
import { TeamPermission } from "@/interfaces/team";
import { usePermission } from "@/hooks/usePermission";
import { createContext, useContext } from "react";
import GoogleCalendarSettings from "@/app/(site)/settings/_components/googleCalendarSettings";
import OutlookCalendarSettings from "@/app/(site)/settings/_components/outlookCalendarSettings";
import BlackoutDatesSettings from "@/app/(site)/settings/_components/blackoutDatesSettings";

type CalendarPermissionContextType = {
	canEdit: boolean;
};

const CalendarPermissionContext = createContext<
	CalendarPermissionContextType | undefined
>(undefined);

export function useSettingsPermission() {
	const context = useContext(CalendarPermissionContext);
	if (context === undefined) {
		return { canEdit: true };
	}
	return context;
}

function CalendarContent() {
	const { checkPermission } = usePermission();
	const canEdit = checkPermission(TeamPermission.EDIT_SETTINGS);

	return (
		<CalendarPermissionContext.Provider value={{ canEdit }}>
			<div className="space-y-6">
				<div className="space-y-6">
					<div className="flex items-center gap-3">
						<div className="bg-blue-500/10 p-2 rounded-lg">
							<Link className="h-5 w-5 text-blue-600" />
						</div>
						<div>
							<h2 className="text-lg font-semibold">Calendar Connections</h2>
							<p className="text-sm text-muted-foreground">
								Connect your external calendars to sync availability
							</p>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<GoogleCalendarSettings />
						<OutlookCalendarSettings />
					</div>
				</div>

				<Separator />

				<div className="space-y-6 max-w-3xl">
					<div className="flex items-center gap-3">
						<div className="bg-destructive/10 p-2 rounded-lg">
							<Settings className="h-5 w-5 text-destructive" />
						</div>
						<div>
							<h2 className="text-lg font-semibold">Availability Settings</h2>
							<p className="text-sm text-muted-foreground">
								Configure dates when you're unavailable for bookings
							</p>
						</div>
					</div>

					<BlackoutDatesSettings />
				</div>
			</div>
		</CalendarPermissionContext.Provider>
	);
}

export default function CalendarPage() {
	return (
		<PermissionGuard permission={TeamPermission.VIEW_SETTINGS}>
			<CalendarContent />
		</PermissionGuard>
	);
}
