"use client";

import { Separator } from "@/components/ui/separator";
import PageHeader from "@/components/pageheader";
import SettingsTabs from "./_components/settingsTabs";
import { useSettingsPermission } from "@/hooks/useSettingsPermission";
import { AlertCircle, ShieldAlert, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Settings() {
	const { canEdit } = useSettingsPermission();

	return (
		<div className="flex-grow h-full overflow-y-auto w-full">
			<div className="w-full max-w-5xl flex flex-col gap-6">
				<PageHeader
					title="Settings"
					description="Manage your account preferences and integrations"
				/>
				{!canEdit ? (
					<Alert variant="default" className="bg-muted/40 border-muted">
						<ShieldAlert className="h-4 w-4 text-amber-500" />
						<AlertTitle className="text-sm font-medium text-amber-500">
							Read-Only Mode
						</AlertTitle>
						<AlertDescription className="text-muted-foreground text-sm">
							You have view-only access to settings. You can browse settings but
							cannot make changes. Contact your team administrator to request
							edit permissions.
						</AlertDescription>
					</Alert>
				) : (
					<Separator />
				)}
				<SettingsTabs />
			</div>
		</div>
	);
}
