import React from "react";
import { Button, ButtonProps } from "@/components/ui/button";
import { usePermission } from "@/hooks/usePermission";
import { TeamPermission } from "@/interfaces/team";

interface PermissionButtonProps extends ButtonProps {
	permission: TeamPermission;
	fallback?: React.ReactNode;
	showTooltip?: boolean;
}

export function PermissionButton({
	permission,
	fallback,
	showTooltip = false,
	...props
}: PermissionButtonProps) {
	const { checkPermission } = usePermission();
	const hasPermission = checkPermission(permission);

	if (!hasPermission) {
		if (fallback) {
			return <>{fallback}</>;
		}
		return null;
	}

	return <Button {...props} />;
}
