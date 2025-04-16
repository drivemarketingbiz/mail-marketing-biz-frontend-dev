import React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { usePermission } from "@/hooks/usePermission";
import { TeamPermission } from "@/interfaces/team";

interface PermissionAlertProps
	extends React.ComponentPropsWithoutRef<typeof Alert> {
	permission: TeamPermission;
	title?: string;
	requirePermission?: boolean;
	children: React.ReactNode;
}

export function PermissionAlert({
	permission,
	title,
	requirePermission = false,
	children,
	...props
}: PermissionAlertProps) {
	const { checkPermission } = usePermission();
	const hasPermission = checkPermission(permission);

	// If requirePermission is true, we only show when the user has the permission
	// If requirePermission is false, we only show when the user doesn't have the permission
	const shouldShow = requirePermission ? hasPermission : !hasPermission;

	if (!shouldShow) {
		return null;
	}

	return (
		<Alert {...props}>
			{title && <AlertTitle>{title}</AlertTitle>}
			<AlertDescription>{children}</AlertDescription>
		</Alert>
	);
}
