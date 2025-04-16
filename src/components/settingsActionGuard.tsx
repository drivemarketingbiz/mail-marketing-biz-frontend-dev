"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useSettingsPermission } from "@/app/(site)/settings/layout";
import { AlertCircle, LockIcon, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface SettingsActionGuardProps {
	children: ReactNode;
	className?: string;
	showAlertMessage?: boolean;
	disableInteraction?: boolean;
	overrideMessage?: string;
	title?: string;
}

export function SettingsActionGuard({
	children,
	className,
	showAlertMessage = false,
	disableInteraction = true,
	overrideMessage,
	title = "Permission Required",
}: SettingsActionGuardProps) {
	const { canEdit } = useSettingsPermission();

	// If user has edit permission, render children normally
	if (canEdit) {
		return <>{children}</>;
	}

	// If user doesn't have edit permission, disable interaction
	return (
		<>
			{showAlertMessage && (
				<Alert className="mb-4">
					<ShieldAlert className="h-4 w-4" />
					<AlertTitle>{title}</AlertTitle>
					<AlertDescription>
						{overrideMessage ||
							"You don't have permission to modify settings. You can view this section, but cannot make changes. Contact your administrator for access."}
					</AlertDescription>
				</Alert>
			)}
			<div
				className={cn(
					"relative group",
					disableInteraction && "pointer-events-none opacity-75",
					className
				)}
				aria-disabled={disableInteraction}
			>
				{children}
				{disableInteraction && (
					<div className="absolute top-2 right-2 bg-muted p-1 rounded-full shadow-sm border">
						<LockIcon className="h-3.5 w-3.5 text-muted-foreground" />
					</div>
				)}
			</div>
		</>
	);
}
