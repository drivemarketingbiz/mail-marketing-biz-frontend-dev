"use client";

import { ReactNode, useEffect } from "react";
import { TeamPermission } from "@/interfaces/team";
import { usePermission } from "@/hooks/usePermission";
import { redirect } from "next/navigation";

interface PermissionGuardProps {
	children: ReactNode;
	permission: TeamPermission;
	redirectTo?: string;
	fallback?: ReactNode;
}

export function PermissionGuard({
	children,
	permission,
	redirectTo = "/dashboard",
	fallback,
}: PermissionGuardProps) {
	const { checkPermission } = usePermission();
	const hasPermission = checkPermission(permission);

	useEffect(() => {
		if (!hasPermission && !fallback) {
			redirect(redirectTo);
		}
	}, [hasPermission, redirectTo, fallback]);

	if (!hasPermission) {
		return fallback || null;
	}

	return <>{children}</>;
}
