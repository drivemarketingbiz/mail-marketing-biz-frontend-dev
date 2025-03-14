"use client";

import { ReactNode } from "react";
import { useTeamPermissions } from "@/hooks/useTeamPermissions";
import { TeamPermission } from "@/interfaces/team";
import { Skeleton } from "@/components/ui/skeleton";

interface PermissionGuardProps {
	teamId: string;
	permission: TeamPermission;
	children: ReactNode;
	fallback?: ReactNode;
}

export function PermissionGuard({
	teamId,
	permission,
	children,
	fallback = null,
}: PermissionGuardProps) {
	const { hasPermission, loading } = useTeamPermissions(teamId);

	if (loading) {
		return <Skeleton className="h-10 w-24" />;
	}

	if (hasPermission(permission)) {
		return <>{children}</>;
	}

	return <>{fallback}</>;
}
