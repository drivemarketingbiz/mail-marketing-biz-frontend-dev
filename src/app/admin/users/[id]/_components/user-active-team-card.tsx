import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Shield } from "lucide-react";
import { User } from "@/lib/getCurrentUser";

interface UserActiveTeamCardProps {
	user: User;
}

export function UserActiveTeamCard({ user }: UserActiveTeamCardProps) {
	if (!user.activeTeam) return null;

	return (
		<Card className="border-blue-200 bg-blue-50">
			<CardHeader>
				<CardTitle className="flex items-center space-x-2 text-blue-900">
					<Shield className="h-5 w-5" />
					<span>Active Team</span>
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				<div>
					<Label className="text-sm font-medium text-blue-900">Team Name</Label>
					<p className="text-sm text-blue-700">{user.activeTeam.name}</p>
				</div>
				<div>
					<Label className="text-sm font-medium text-blue-900">
						Role in Team
					</Label>
					<p className="text-sm text-blue-700">{user.activeTeam.role}</p>
				</div>
				<div>
					<Label className="text-sm font-medium text-blue-900">
						Team Owner
					</Label>
					<p className="text-sm text-blue-700">
						{user.activeTeam.isOwner ? "Yes" : "No"}
					</p>
				</div>
			</CardContent>
		</Card>
	);
}
