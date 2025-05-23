"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";
import { FiCornerUpLeft, FiCornerUpRight } from "react-icons/fi";
import { RiLogoutCircleLine } from "react-icons/ri";
import { RiMenuFill } from "react-icons/ri";
import { deleteCookie } from "cookies-next";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { siteConfig } from "@/config/site";
import { TbHomeFilled, TbMessageFilled } from "react-icons/tb";
import { MdAttachEmail, MdOutlineAutoMode } from "react-icons/md";
import { MdEmail } from "react-icons/md";
import { MdMarkEmailRead } from "react-icons/md";
import { MdOutlineImportContacts } from "react-icons/md";
import { SiFormstack, SiScrapbox } from "react-icons/si";
import { IoSettings } from "react-icons/io5";
import { FaAngleRight, FaUsers, FaCalendarAlt } from "react-icons/fa";
import { HelpCircle } from "lucide-react";
import Image from "next/image";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { User } from "@/lib/getCurrentUser";
import { useUser } from "@/providers/userProvider";

type SidebarItem = {
	icon: React.ComponentType<any>;
	label: string;
	href: string;
	badge?: number | undefined;
};

export const sidebarGroups: { name: string; items: SidebarItem[] }[] = [
	{
		name: "Overview",
		items: [{ icon: TbHomeFilled, label: "Dashboard", href: "/dashboard" }],
	},
	{
		name: "Data Collection",
		items: [
			{ icon: SiScrapbox, label: "Scraping", href: "/scraping" },
			{ icon: MdOutlineImportContacts, label: "Contacts", href: "/contacts" },
			{
				icon: SiFormstack,
				label: "Lead Forms",
				href: "/lead-forms",
			},
			{
				icon: FaCalendarAlt,
				label: "Meetings",
				href: "/meetings",
			},
			{
				icon: TbMessageFilled,
				label: "Conversations",
				href: "/conversations",
			},
		],
	},
	{
		name: "Email Operations",
		items: [
			{ icon: MdMarkEmailRead, label: "Verify Email", href: "/verify-email" },
			{
				icon: MdEmail,
				label: "Campaigns",
				href: "/email-campaign",
			},
			{ icon: MdAttachEmail, label: "Connect Email", href: "/connect-email" },
			{ icon: MdOutlineAutoMode, label: "Warmup Email", href: "/warmup" },
		],
	},
	{
		name: "Collaboration",
		items: [{ icon: FaUsers, label: "Teams", href: "/teams" }],
	},
	// {
	// 	name: "Billing",
	// 	items: [
	// 		{ icon: RiMoneyDollarCircleFill, label: "Billing", href: "/billing" },
	// 	],
	// },
	{
		name: "System",
		items: [
			{ icon: IoSettings, label: "Settings", href: "/settings" },
			{ icon: HelpCircle, label: "Support Center", href: "/support" },
			// { icon: RiKey2Line, label: "API Keys", href: "/api-keys" },
		],
	},
];

const Sidebar = () => {
	const [isCollapsed, setIsCollapsed] = useState(false);
	const pathname = usePathname();
	const { user } = useUser();

	const toggleSidebar = () => setIsCollapsed(!isCollapsed);

	const handleLogout = () => {
		deleteCookie("authToken");
		window.location.href = "/";
	};

	const { data: userData } = useApiQuery<Response<User>>(["user"], "/users/me");

	const updatedSidebarGroups = sidebarGroups.map((group) => {
		if (group.name === "Notifications") {
			return {
				...group,
				items: group.items.map((item) => ({
					...item,
					badge: undefined,
				})),
			};
		}

		if (
			userData?.data?.email !== "jb@marketing.biz" &&
			userData?.data?.email !== "Jb@marketing.biz"
		) {
			return {
				...group,
				items: group.items.filter((item) => item.label !== "Scraping"),
			};
		}

		return group;
	});

	const isActiveRoute = (href: string) => {
		if (href === "/") return pathname === href;

		return pathname.startsWith(href);
	};

	// Show active team badge if user is in a team context
	const activeTeamBadge = user?.activeTeam ? (
		<Badge variant="outline" className="ml-2 text-xs">
			{user.activeTeam.name}
		</Badge>
	) : null;

	const SidebarContent = ({ isMobile = false }) => (
		<>
			<div className="p-4 flex items-center justify-between">
				{(!isCollapsed || isMobile) && (
					<Link href="/">
						<div className="flex items-center gap-3">
							<Image
								src={siteConfig.logo}
								alt={siteConfig.name}
								width={24}
								height={24}
							/>
							<span className="text-xl font-bold">{siteConfig.name}</span>
						</div>
					</Link>
				)}
				{!isMobile && (
					<Button
						variant="ghost"
						size="icon"
						onClick={toggleSidebar}
						className="hover:bg-secondary/90 hover:text-primary"
					>
						{isCollapsed ? (
							<FiCornerUpRight className="h-4 w-4" />
						) : (
							<FiCornerUpLeft className="h-4 w-4" />
						)}
					</Button>
				)}
			</div>

			<ScrollArea className="flex-1">
				<nav className="space-y-4">
					{updatedSidebarGroups.map((group, index) => (
						<div key={group.name}>
							{(!isCollapsed || isMobile) && (
								<div className="px-4 py-2 text-xs font-semibold text-primary/70 uppercase tracking-wider">
									{group.name}
									{group.name === "Teams" && activeTeamBadge}
								</div>
							)}
							{group.items.map((item) => (
								<div className="w-full px-4 my-2 relative" key={item.href}>
									<Link href={item.href}>
										<Button
											variant="ghost"
											className={cn(
												"w-full justify-start px-2",
												isActiveRoute(item.href)
													? `font-medium hover:bg-secondary bg-secondary`
													: "hover:bg-secondary/90"
											)}
										>
											<item.icon
												className={cn(
													"h-5 w-5",
													isCollapsed && !isMobile ? "mr-0" : "mr-2"
												)}
											/>
											{(!isCollapsed || isMobile) && (
												<span className="text-base font-normal">
													{item.label}
													{item.badge && (
														<Badge variant="destructive" className="ml-2">
															{item.badge}
														</Badge>
													)}
												</span>
											)}

											{isActiveRoute(item.href) && !isCollapsed && (
												<FaAngleRight className="h-3 w-3 ml-auto" />
											)}

											{isActiveRoute(item.href) && !isCollapsed && (
												<div className="absolute left-0 top-0 h-full w-2 bg-primary rounded-tr-2xl rounded-br-2xl" />
											)}
										</Button>
									</Link>
								</div>
							))}
						</div>
					))}
				</nav>
			</ScrollArea>

			<div className="px-3 py-4 border-t">
				<Button
					variant="ghost"
					className={cn("w-full justify-start hover:bg-secondary/90")}
					onClick={handleLogout}
				>
					<RiLogoutCircleLine
						className={cn(
							"h-4 w-4",
							isCollapsed && !isMobile ? "mr-0" : "mr-2"
						)}
					/>
					{(!isCollapsed || isMobile) && (
						<span className="text-base font-medium">Logout</span>
					)}
				</Button>
			</div>
		</>
	);

	return (
		<>
			{/* Mobile Sidebar */}
			<Sheet>
				<SheetTrigger asChild>
					<Button
						variant="default"
						size="sm"
						className="fixed top-4 left-6 z-50 md:hidden"
					>
						<RiMenuFill className="h-4 w-4" />
					</Button>
				</SheetTrigger>
				<SheetContent
					side="left"
					className="p-0 bg-background text-foreground w-64"
				>
					<SidebarContent isMobile={true} />
				</SheetContent>
			</Sheet>

			{/* Desktop Sidebar */}
			<motion.div
				className={cn(
					"fixed md:relative inset-y-0 h-full left-0 z-40 hidden md:flex flex-col bg-background text-foreground border-r",
					isCollapsed ? "w-16" : "w-[300px]"
				)}
				animate={{ width: isCollapsed ? 64 : 300 }}
				transition={{ duration: 0.3 }}
			>
				<SidebarContent />
			</motion.div>
		</>
	);
};

export default Sidebar;
