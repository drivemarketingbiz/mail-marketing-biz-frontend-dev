import React from "react";
import { usePermission } from "@/hooks/usePermission";
import { TeamPermission } from "@/interfaces/team";
import { cn } from "@/lib/utils";

interface PermissionPlaceholderProps {
	permission: TeamPermission;
	fallback?: React.ReactNode;
	requirePermission?: boolean;
	children: React.ReactNode;
	className?: string;
	placeholderText?: string;
	placeholderIcon?: React.ReactNode;
}

export function PermissionPlaceholder({
	permission,
	fallback,
	requirePermission = true,
	children,
	className,
	placeholderText = "You don't have permission to view this content",
	placeholderIcon,
}: PermissionPlaceholderProps) {
	const { checkPermission } = usePermission();
	const hasPermission = checkPermission(permission);

	// If requirePermission is true, we only show content when the user has the permission
	// If requirePermission is false, we only show content when the user doesn't have the permission
	const shouldShowContent = requirePermission ? hasPermission : !hasPermission;

	if (shouldShowContent) {
		return <>{children}</>;
	}

	if (fallback) {
		return <>{fallback}</>;
	}

	return (
		<div
			className={cn(
				"flex flex-col items-center justify-center p-6 text-center rounded-md bg-muted/50 border border-dashed",
				className
			)}
		>
			{placeholderIcon && (
				<div className="mb-2 text-muted-foreground">{placeholderIcon}</div>
			)}
			<p className="text-sm text-muted-foreground">{placeholderText}</p>
		</div>
	);
}
