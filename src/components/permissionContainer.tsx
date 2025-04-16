import React from "react";
import { usePermission } from "@/hooks/usePermission";
import { TeamPermission } from "@/interfaces/team";

interface PermissionContainerProps {
	permission: TeamPermission;
	fallback?: React.ReactNode;
	requirePermission?: boolean;
	children: React.ReactNode;
	className?: string;
}

export function PermissionContainer({
	permission,
	fallback,
	requirePermission = true,
	children,
	className,
}: PermissionContainerProps) {
	const { checkPermission } = usePermission();
	const hasPermission = checkPermission(permission);

	// If requirePermission is true, we only show when the user has the permission
	// If requirePermission is false, we only show when the user doesn't have the permission
	const shouldShow = requirePermission ? hasPermission : !hasPermission;

	if (!shouldShow) {
		if (fallback) {
			return <>{fallback}</>;
		}
		return null;
	}

	return <div className={className}>{children}</div>;
}
