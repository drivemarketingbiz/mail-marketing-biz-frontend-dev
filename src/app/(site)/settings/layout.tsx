"use client";

import { ReactNode } from "react";
import { PermissionGuard } from "@/components/permissionGuard";
import { TeamPermission } from "@/interfaces/team";
import { usePermission } from "@/hooks/usePermission";
import { SettingsPermissionContext } from "@/hooks/useSettingsPermission";

interface SettingsLayoutProps {
	children: ReactNode;
}

export default function SettingsLayout({ children }: SettingsLayoutProps) {
	const { checkPermission } = usePermission();
	const canEdit = checkPermission(TeamPermission.EDIT_SETTINGS);

	return (
		<PermissionGuard permission={TeamPermission.VIEW_SETTINGS}>
			<SettingsPermissionContext.Provider value={{ canEdit }}>
				{children}
			</SettingsPermissionContext.Provider>
		</PermissionGuard>
	);
}
