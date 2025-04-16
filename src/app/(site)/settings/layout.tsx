"use client";

import { ReactNode, createContext, useContext } from "react";
import { PermissionGuard } from "@/components/permissionGuard";
import { TeamPermission } from "@/interfaces/team";
import { usePermission } from "@/hooks/usePermission";

// Create a context to share the edit permission status
type SettingsPermissionContextType = {
	canEdit: boolean;
};

const SettingsPermissionContext = createContext<
	SettingsPermissionContextType | undefined
>(undefined);

// Hook to use the settings permission context
export function useSettingsPermission() {
	const context = useContext(SettingsPermissionContext);
	if (context === undefined) {
		throw new Error(
			"useSettingsPermission must be used within a SettingsLayout"
		);
	}
	return context;
}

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
