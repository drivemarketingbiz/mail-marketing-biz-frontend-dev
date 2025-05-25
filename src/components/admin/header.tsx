"use client";

import { User } from "@/lib/getCurrentUser";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, User as UserIcon } from "lucide-react";
import { deleteCookie } from "cookies-next";

interface AdminHeaderProps {
	user: User;
}

export function adminHeader({ user }: AdminHeaderProps) {
	const handleLogout = () => {
		deleteCookie("authToken");
		window.location.href = "/";
	};

	return (
		<header className="border-b h-16 px-6 py-3">
			<div className="flex items-center justify-end">
				<div className="flex items-center space-x-4">
					<div className="flex items-center space-x-3">
						<Avatar className="h-8 w-8">
							<AvatarImage src={user.picture} alt={user.firstName} />
							<AvatarFallback>
								<UserIcon className="h-4 w-4" />
							</AvatarFallback>
						</Avatar>
						<div className="text-right">
							<p className="text-sm font-medium text-gray-900">
								{user.firstName} {user.lastName}
							</p>
							<p className="text-xs text-gray-500">
								{user.globalRole === "super_admin" ? "Super Admin" : "Admin"}
							</p>
						</div>
					</div>

					<Button
						variant="outline"
						size="sm"
						onClick={handleLogout}
						className="ml-4"
					>
						<LogOut className="h-4 w-4 mr-2" />
						Logout
					</Button>
				</div>
			</div>
		</header>
	);
}
