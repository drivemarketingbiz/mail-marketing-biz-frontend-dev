import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Shield } from "lucide-react";
import { User } from "@/lib/getCurrentUser";

interface UserSecurityCardProps {
	user: User;
	getRoleBadgeVariant: (
		role?: string
	) => "destructive" | "default" | "secondary";
	getStatusBadgeVariant: (isSuspended?: boolean) => "destructive" | "default";
}

export function UserSecurityCard({
	user,
	getRoleBadgeVariant,
	getStatusBadgeVariant,
}: UserSecurityCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center space-x-2">
					<Shield className="h-5 w-5" />
					<span>Security & Permissions</span>
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<div>
							<Label className="text-sm font-medium">Global Role</Label>
							<p className="text-sm text-muted-foreground">
								System-wide access level
							</p>
						</div>
						<Badge
							variant={getRoleBadgeVariant(user.globalRole)}
							className="capitalize"
						>
							{(user.globalRole || "user").replace("_", " ")}
						</Badge>
					</div>

					<Separator />

					<div className="flex items-center justify-between">
						<div>
							<Label className="text-sm font-medium">Account Status</Label>
							<p className="text-sm text-muted-foreground">
								Current account standing
							</p>
						</div>
						<Badge variant={getStatusBadgeVariant(user.isSuspended)}>
							{user.isSuspended ? "Suspended" : "Active"}
						</Badge>
					</div>

					<Separator />

					<div className="flex items-center justify-between">
						<div>
							<Label className="text-sm font-medium">Email Verification</Label>
							<p className="text-sm text-muted-foreground">
								Email address verification status
							</p>
						</div>
						<Badge variant={user.emailVerifiedAt ? "default" : "secondary"}>
							{user.emailVerifiedAt ? "Verified" : "Not Verified"}
						</Badge>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
