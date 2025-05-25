import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users } from "lucide-react";
import { User } from "@/lib/getCurrentUser";

interface UserAdditionalInfoCardProps {
	user: User;
	formatUserName: (user: User) => string;
	getInitials: (user: User) => string;
}

export function UserAdditionalInfoCard({
	user,
	formatUserName,
	getInitials,
}: UserAdditionalInfoCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center space-x-2">
					<Users className="h-5 w-5" />
					<span>Additional Information</span>
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="space-y-4">
					<div>
						<Label className="text-sm font-medium">Full Name</Label>
						<p className="text-sm text-muted-foreground">
							{formatUserName(user)}
						</p>
					</div>

					<div>
						<Label className="text-sm font-medium">First Name</Label>
						<p className="text-sm text-muted-foreground">{user.firstName}</p>
					</div>

					<div>
						<Label className="text-sm font-medium">Last Name</Label>
						<p className="text-sm text-muted-foreground">
							{user.lastName || "Not provided"}
						</p>
					</div>

					<div>
						<Label className="text-sm font-medium">Profile Picture</Label>
						<div className="mt-2">
							{user.picture ? (
								<div className="flex items-center space-x-3">
									<Avatar className="h-10 w-10">
										<AvatarImage src={user.picture} alt="Profile" />
										<AvatarFallback>{getInitials(user)}</AvatarFallback>
									</Avatar>
									<p className="text-sm text-muted-foreground font-mono">
										{user.picture}
									</p>
								</div>
							) : (
								<p className="text-sm text-muted-foreground">
									No profile picture
								</p>
							)}
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
