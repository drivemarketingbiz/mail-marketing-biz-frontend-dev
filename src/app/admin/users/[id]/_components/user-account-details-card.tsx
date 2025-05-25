import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Calendar, Clock, Mail } from "lucide-react";
import { format } from "date-fns";
import { User } from "@/lib/getCurrentUser";

interface UserAccountDetailsCardProps {
	user: User;
}

export function UserAccountDetailsCard({ user }: UserAccountDetailsCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center space-x-2">
					<Calendar className="h-5 w-5" />
					<span>Account Details</span>
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div className="space-y-4">
						<div>
							<Label className="text-sm font-medium flex items-center space-x-2">
								<Calendar className="h-4 w-4" />
								<span>Account Created</span>
							</Label>
							<p className="text-sm text-muted-foreground mt-1">
								{format(new Date(user.createdAt), "PPP pp")}
							</p>
						</div>

						<div>
							<Label className="text-sm font-medium flex items-center space-x-2">
								<Clock className="h-4 w-4" />
								<span>Last Updated</span>
							</Label>
							<p className="text-sm text-muted-foreground mt-1">
								{format(new Date(user.updatedAt), "PPP pp")}
							</p>
						</div>

						<div>
							<Label className="text-sm font-medium flex items-center space-x-2">
								<Clock className="h-4 w-4" />
								<span>Last Login</span>
							</Label>
							<p className="text-sm text-muted-foreground mt-1">
								{user.lastLoginAt
									? format(new Date(user.lastLoginAt), "PPP pp")
									: "Never logged in"}
							</p>
						</div>
					</div>

					<div className="space-y-4">
						<div>
							<Label className="text-sm font-medium flex items-center space-x-2">
								<Mail className="h-4 w-4" />
								<span>Email Verified</span>
							</Label>
							<p className="text-sm text-muted-foreground mt-1">
								{user.emailVerifiedAt
									? format(new Date(user.emailVerifiedAt), "PPP pp")
									: "Not verified"}
							</p>
						</div>

						<div>
							<Label className="text-sm font-medium">Google ID</Label>
							<p className="text-sm text-muted-foreground mt-1 font-mono">
								{user.googleId || "Not connected"}
							</p>
						</div>

						<div>
							<Label className="text-sm font-medium">User ID</Label>
							<p className="text-sm text-muted-foreground mt-1 font-mono">
								{user.id}
							</p>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
