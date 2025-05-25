import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CreditCard } from "lucide-react";
import { User } from "@/lib/getCurrentUser";

interface UserSubscriptionCardProps {
	user: User;
}

export function UserSubscriptionCard({ user }: UserSubscriptionCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center space-x-2">
					<CreditCard className="h-5 w-5" />
					<span>Subscription Information</span>
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div>
						<Label className="text-sm font-medium">
							Active Subscription ID
						</Label>
						<p className="text-sm text-muted-foreground mt-1 font-mono">
							{user.activeSubscriptionId || "No active subscription"}
						</p>
					</div>
					<div>
						<Label className="text-sm font-medium">Subscription Status</Label>
						<div className="mt-1">
							<Badge
								variant={user.activeSubscriptionId ? "default" : "secondary"}
							>
								{user.activeSubscriptionId ? "Active" : "No Subscription"}
							</Badge>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
