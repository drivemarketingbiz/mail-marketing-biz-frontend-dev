"use client";

import { ReactNode } from "react";
import { TeamPermission } from "@/interfaces/team";
import { usePermission } from "@/hooks/usePermission";
import { AlertTriangle, Home, ShieldOff } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

interface PermissionGuardProps {
	children: ReactNode;
	permission: TeamPermission;
	fallback?: ReactNode;
}

export function PermissionGuard({
	children,
	permission,
	fallback,
}: PermissionGuardProps) {
	const { checkPermission } = usePermission();
	const hasPermission = checkPermission(permission);

	if (hasPermission) {
		return <>{children}</>;
	}

	// If user doesn't have permission, show a message instead of redirecting
	if (fallback) {
		return <>{fallback}</>;
	}

	return (
		<div className="h-full w-full flex items-center justify-center p-8">
			<Card className="max-w-md p-6 space-y-6 border-destructive/30">
				<div className="flex flex-col items-center text-center space-y-2">
					<div className="p-3 bg-destructive/10 rounded-full">
						<ShieldOff className="h-8 w-8 text-destructive" />
					</div>
					<h2 className="text-xl font-semibold">Access Restricted</h2>
					<p className="text-muted-foreground">
						You don't have permission to access this page. This could be because
						your account doesn't have the required permissions.
					</p>
				</div>

				<Alert>
					<AlertTriangle className="h-4 w-4" />
					<AlertDescription>
						Required permission:{" "}
						<span className="font-mono text-xs bg-muted p-1 rounded">
							{permission}
						</span>
					</AlertDescription>
				</Alert>

				<Separator />

				<div className="pt-2 flex flex-col gap-3">
					<p className="text-sm text-muted-foreground">
						If you believe this is a mistake, please contact your team
						administrator for assistance.
					</p>
					<Link href="/dashboard" className="w-full">
						<Button className="w-full" variant="outline">
							<Home className="mr-2 h-4 w-4" />
							Go to Dashboard
						</Button>
					</Link>
				</div>
			</Card>
		</div>
	);
}
