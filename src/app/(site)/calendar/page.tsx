"use client";

import { Settings, Calendar, ArrowRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { PermissionGuard } from "@/components/permissionGuard";
import { TeamPermission } from "@/interfaces/team";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Link from "next/link";

function CalendarContent() {
	return (
		<div className="space-y-6">
			<Alert className="bg-blue-50/50 border-blue-200">
				<Calendar className="h-4 w-4 text-blue-600" />
				<AlertDescription className="flex items-center justify-between">
					<span className="text-blue-800">
						Connect your external calendars (Google, Outlook) to sync
						availability
					</span>
					<Link href="/settings?tab=integrations">
						<Button
							variant="outline"
							size="sm"
							className="gap-2 text-blue-600 border-blue-200 hover:bg-blue-50"
						>
							Go to Settings
							<ArrowRight className="h-4 w-4" />
						</Button>
					</Link>
				</AlertDescription>
			</Alert>

			<Separator />

			{/* Availability Settings */}
			<div className="space-y-6 max-w-3xl">
				<div className="flex items-center gap-3">
					<div className="bg-primary/10 p-2 rounded-lg">
						<Settings className="h-5 w-5 text-primary" />
					</div>
					<div>
						<h2 className="text-lg font-semibold">Availability Settings</h2>
						<p className="text-sm text-muted-foreground">
							Configure dates when you're unavailable for bookings
						</p>
					</div>
				</div>

				<Alert className="bg-amber-50/50 border-amber-200">
					<Calendar className="h-4 w-4 text-amber-600" />
					<AlertDescription className="flex items-center justify-between">
						<span className="text-amber-800">
							Availability settings have been moved to the meetings calendar
							view for better integration
						</span>
						<Link href="/meetings">
							<Button
								variant="outline"
								size="sm"
								className="gap-2 text-amber-600 border-amber-200 hover:bg-amber-50"
							>
								Go to Meetings
								<ArrowRight className="h-4 w-4" />
							</Button>
						</Link>
					</AlertDescription>
				</Alert>
			</div>
		</div>
	);
}

export default function CalendarPage() {
	return (
		<PermissionGuard permission={TeamPermission.VIEW_SETTINGS}>
			<CalendarContent />
		</PermissionGuard>
	);
}
