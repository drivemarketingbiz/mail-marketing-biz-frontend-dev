import React from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { usePermission } from "@/hooks/usePermission";
import { TeamPermission } from "@/interfaces/team";

interface PermissionMenuItemProps
	extends React.ComponentPropsWithoutRef<typeof DropdownMenuItem> {
	permission: TeamPermission;
}

export function PermissionMenuItem({
	permission,
	...props
}: PermissionMenuItemProps) {
	const { checkPermission } = usePermission();
	const hasPermission = checkPermission(permission);

	if (!hasPermission) {
		return null;
	}

	return <DropdownMenuItem {...props} />;
}
