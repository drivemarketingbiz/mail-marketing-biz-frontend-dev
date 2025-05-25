import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Ban } from "lucide-react";
import { format } from "date-fns";
import { User } from "@/lib/getCurrentUser";

interface UserAccountStatusCardProps {
	user: User;
}

export function UserAccountStatusCard({ user }: UserAccountStatusCardProps) {
	if (!user.isSuspended) return null;

	return (
		<Card className="border-red-200 bg-red-50">
			<CardHeader>
				<CardTitle className="flex items-center space-x-2 text-red-900">
					<Ban className="h-5 w-5" />
					<span>Account Suspended</span>
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				<div>
					<Label className="text-sm font-medium text-red-900">
						Suspended On
					</Label>
					<p className="text-sm text-red-700">
						{user.suspendedAt
							? format(new Date(user.suspendedAt), "PPP pp")
							: "Unknown"}
					</p>
				</div>
				{user.suspendedReason && (
					<div>
						<Label className="text-sm font-medium text-red-900">Reason</Label>
						<p className="text-sm text-red-700">{user.suspendedReason}</p>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
