"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User } from "@/lib/getCurrentUser";
import { cn } from "@/lib/utils";
import {
	BarChart3,
	Users,
	UsersIcon,
	Activity,
	Settings,
	Shield,
	Home,
} from "lucide-react";

interface AdminSidebarProps {
	user: User;
}

const navigationItems = [
	{
		title: "Dashboard",
		href: "/admin",
		icon: BarChart3,
		exact: true,
	},
	{
		title: "Users",
		href: "/admin/users",
		icon: Users,
	},
	{
		title: "Teams",
		href: "/admin/teams",
		icon: UsersIcon,
	},
	{
		title: "Activity",
		href: "/admin/activity",
		icon: Activity,
	},
	{
		title: "Settings",
		href: "/admin/settings",
		icon: Settings,
	},
];

export function adminSidebar({ user }: AdminSidebarProps) {
	const pathname = usePathname();

	return (
		<div className="w-64 bg-white shadow-sm border-r border-gray-200">
			<div className="p-6">
				<div className="flex items-center space-x-2">
					<Shield className="h-6 w-6 text-blue-600" />
					<h1 className="text-lg font-semibold text-gray-900">Admin Panel</h1>
				</div>
				<p className="text-sm text-gray-500 mt-1">
					{user.globalRole === "super_admin" ? "Super Admin" : "Admin"}
				</p>
			</div>

			<nav className="mt-6 px-3">
				<div className="space-y-1">
					{navigationItems.map((item) => {
						const isActive = item.exact
							? pathname === item.href
							: pathname.startsWith(item.href);

						return (
							<Link
								key={item.href}
								href={item.href}
								className={cn(
									"flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
									isActive
										? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
										: "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
								)}
							>
								<item.icon className="mr-3 h-4 w-4" />
								{item.title}
							</Link>
						);
					})}
				</div>

				<div className="mt-8 pt-6 border-t border-gray-200">
					<Link
						href="/dashboard"
						className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900 transition-colors"
					>
						<Home className="mr-3 h-4 w-4" />
						Back to App
					</Link>
				</div>
			</nav>
		</div>
	);
}
