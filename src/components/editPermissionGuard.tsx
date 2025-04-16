"use client";

import { ReactNode } from "react";
import { TeamPermission } from "@/interfaces/team";
import { usePermission } from "@/hooks/usePermission";
import { cn } from "@/lib/utils";

interface EditPermissionGuardProps {
	children: ReactNode;
	className?: string;
	disableInteraction?: boolean;
	showMessage?: boolean;
}

export function EditPermissionGuard({
	children,
	className = "",
	disableInteraction = true,
	showMessage = false,
}: EditPermissionGuardProps) {
	const { checkPermission } = usePermission();
	const canEdit = checkPermission(TeamPermission.EDIT_SETTINGS);

	if (canEdit) {
		return <>{children}</>;
	}

	// If user doesn't have edit permission
	return (
		<div
			className={cn(
				"relative group",
				disableInteraction && "pointer-events-none opacity-70",
				className
			)}
			aria-disabled={disableInteraction}
		>
			{children}
			{showMessage && (
				<div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
					<p className="text-sm font-medium text-muted-foreground bg-background p-2 rounded-md border">
						You don't have permission to edit settings
					</p>
				</div>
			)}
		</div>
	);
}
