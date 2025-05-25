import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Mail, Phone, Globe, Settings } from "lucide-react";
import { User } from "@/lib/getCurrentUser";

interface UserProfileCardProps {
	user: User;
	getRoleBadgeVariant: (role?: string) => "destructive" | "default" | "secondary";
	getStatusBadgeVariant: (isSuspended?: boolean) => "destructive" | "default";
	formatUserName: (user: User) => string;
	getInitials: (user: User) => string;
}

export function UserProfileCard({
	user,
	getRoleBadgeVariant,
	getStatusBadgeVariant,
	formatUserName,
	getInitials,
}: UserProfileCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center space-x-2">
					<Settings className="h-5 w-5" />
					<span>Profile Information</span>
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-6">
				<div className="flex flex-col items-center space-y-4">
					<Avatar className="h-24 w-24">
						<AvatarImage src={user.picture} alt={formatUserName(user)} />
						<AvatarFallback className="text-xl">
							{getInitials(user)}
						</AvatarFallback>
					</Avatar>
					<div className="text-center">
						<h3 className="text-xl font-semibold">
							{formatUserName(user)}
						</h3>
						<p className="text-muted-foreground">{user.email}</p>
						<div className="flex items-center justify-center space-x-2 mt-2">
							<Badge
								variant={getRoleBadgeVariant(user.globalRole)}
								className="capitalize"
							>
								{(user.globalRole || "user").replace("_", " ")}
							</Badge>
							<Badge variant={getStatusBadgeVariant(user.isSuspended)}>
								{user.isSuspended ? "Suspended" : "Active"}
							</Badge>
						</div>
					</div>
				</div>

				<Separator />

				<div className="space-y-4">
					<div className="flex items-center space-x-3">
						<Mail className="h-4 w-4 text-muted-foreground" />
						<div className="flex-1">
							<Label className="text-sm font-medium">Email</Label>
							<p className="text-sm">{user.email}</p>
						</div>
					</div>

					<div className="flex items-center space-x-3">
						<Phone className="h-4 w-4 text-muted-foreground" />
						<div className="flex-1">
							<Label className="text-sm font-medium">Phone Number</Label>
							<p className="text-sm">
								{user.phoneNumber || "Not provided"}
							</p>
						</div>
					</div>

					<div className="flex items-center space-x-3">
						<Globe className="h-4 w-4 text-muted-foreground" />
						<div className="flex-1">
							<Label className="text-sm font-medium">Timezone</Label>
							<p className="text-sm">{user.timezone}</p>
						</div>
					</div>

					<div className="flex items-center space-x-3">
						<Settings className="h-4 w-4 text-muted-foreground" />
						<div className="flex-1">
							<Label className="text-sm font-medium">
								SMS Notifications
							</Label>
							<p className="text-sm">
								{user.receiveLeadSmsNotifications ? "Enabled" : "Disabled"}
							</p>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
} 