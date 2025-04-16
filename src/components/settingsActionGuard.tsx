"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useSettingsPermission } from "@/app/(site)/settings/layout";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface SettingsActionGuardProps {
	children: ReactNode;
	className?: string;
	showAlertMessage?: boolean;
	disableInteraction?: boolean;
	overrideMessage?: string;
}

export function SettingsActionGuard({
	children,
	className,
	showAlertMessage = false,
	disableInteraction = true,
	overrideMessage,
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
					<AlertCircle className="h-4 w-4" />
					<AlertDescription>
						{overrideMessage ||
							"You don't have permission to modify settings. Contact your administrator for access."}
					</AlertDescription>
				</Alert>
			)}
			<div
				className={cn(
					"relative",
					disableInteraction && "pointer-events-none opacity-70",
					className
				)}
				aria-disabled={disableInteraction}
			>
				{children}
			</div>
		</>
	);
}
