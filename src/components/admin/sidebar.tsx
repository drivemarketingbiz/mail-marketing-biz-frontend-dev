"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User } from "@/lib/getCurrentUser";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { deleteCookie } from "cookies-next";
import {
	FaAngleRight,
	FaAngleDown,
	FaHome,
	FaUsers,
	FaUserFriends,
	FaShieldAlt,
	FaDatabase,
	FaEnvelope,
	FaFile,
	FaLock,
	FaGlobe,
	FaCog,
	FaEye,
	FaUserCog,
	FaExclamationTriangle,
	FaArchive,
	FaBell,
	FaCreditCard,
	FaComments,
	FaCalendarAlt,
	FaBolt,
	FaQuestionCircle,
} from "react-icons/fa";
import {
	RiDashboardFill,
	RiPulseFill,
	RiLogoutCircleFill,
	RiMenuFill,
	RiSettings3Fill,
	RiMailFill,
	RiDatabase2Fill,
	RiFileTextFill,
	RiGlobalFill,
	RiShieldFill,
	RiUser3Fill,
	RiTeamFill,
	RiEyeFill,
	RiUserSettingsFill,
	RiShieldCheckFill,
	RiErrorWarningFill,
	RiArchiveFill,
	RiNotification3Fill,
	RiBankCard2Fill,
	RiMessage3Fill,
	RiCalendarEventFill,
	RiCustomerService2Fill,
} from "react-icons/ri";
import Image from "next/image";
import { siteConfig } from "@/config/site";

interface AdminSidebarProps {
	user: User;
}

type AdminSidebarSubItem = {
	icon: React.ComponentType<any>;
	label: string;
	href: string;
	badge?: number | undefined;
	subItems?: AdminSidebarSubItem[];
	superAdminOnly?: boolean;
};

type AdminSidebarItem = {
	icon: React.ComponentType<any>;
	label: string;
	href?: string;
	badge?: number | undefined;
	subItems?: AdminSidebarSubItem[];
	isExpandable?: boolean;
	superAdminOnly?: boolean;
};

export const adminSidebarGroups: { name: string; items: AdminSidebarItem[] }[] =
	[
		{
			name: "Overview",
			items: [
				{
					icon: RiDashboardFill,
					label: "Dashboard",
					href: "/admin",
				},
				{
					icon: RiPulseFill,
					label: "System Activity",
					href: "/admin/activity",
				},
			],
		},
		{
			name: "User Management",
			items: [
				{
					icon: RiUser3Fill,
					label: "Users",
					isExpandable: true,
					subItems: [
						{
							icon: RiEyeFill,
							label: "All Users",
							href: "/admin/users",
						},
						{
							icon: RiUserSettingsFill,
							label: "User Roles",
							href: "/admin/users/roles",
						},
						{
							icon: RiShieldCheckFill,
							label: "Permissions",
							href: "/admin/users/permissions",
						},
						{
							icon: RiErrorWarningFill,
							label: "Suspended Users",
							href: "/admin/users/suspended",
						},
					],
				},
				{
					icon: RiTeamFill,
					label: "Teams",
					isExpandable: true,
					subItems: [
						{
							icon: RiEyeFill,
							label: "All Teams",
							href: "/admin/teams",
						},
						{
							icon: RiUserSettingsFill,
							label: "Team Settings",
							href: "/admin/teams/settings",
						},
						{
							icon: RiArchiveFill,
							label: "Archived Teams",
							href: "/admin/teams/archived",
						},
					],
				},
			],
		},
		{
			name: "Content & Communication",
			items: [
				{
					icon: RiMailFill,
					label: "Email Management",
					isExpandable: true,
					subItems: [
						{
							icon: RiEyeFill,
							label: "Email Overview",
							href: "/admin/emails",
						},
						{
							icon: FaBolt,
							label: "Email Campaigns",
							href: "/admin/emails/campaigns",
						},
						{
							icon: RiSettings3Fill,
							label: "SMTP Settings",
							href: "/admin/emails/smtp",
						},
						{
							icon: RiErrorWarningFill,
							label: "Blocked Emails",
							href: "/admin/emails/blocked",
						},
					],
				},
				{
					icon: RiMessage3Fill,
					label: "Communications",
					isExpandable: true,
					subItems: [
						{
							icon: RiNotification3Fill,
							label: "Notifications",
							href: "/admin/communications/notifications",
						},
						{
							icon: RiMessage3Fill,
							label: "System Messages",
							href: "/admin/communications/messages",
						},
						{
							icon: RiCustomerService2Fill,
							label: "Support Tickets",
							href: "/admin/communications/support",
						},
					],
				},
			],
		},
		{
			name: "System",
			items: [
				{
					icon: RiDatabase2Fill,
					label: "Data Management",
					isExpandable: true,
					subItems: [
						{
							icon: RiDatabase2Fill,
							label: "Database Status",
							href: "/admin/data/database",
						},
						{
							icon: RiArchiveFill,
							label: "Backups",
							href: "/admin/data/backups",
						},
						{
							icon: RiFileTextFill,
							label: "Audit Logs",
							href: "/admin/data/logs",
						},
					],
					superAdminOnly: true,
				},
				{
					icon: RiBankCard2Fill,
					label: "Billing & Plans",
					isExpandable: true,
					subItems: [
						{
							icon: RiBankCard2Fill,
							label: "Subscription Overview",
							href: "/admin/billing",
						},
						{
							icon: RiEyeFill,
							label: "Payment History",
							href: "/admin/billing/payments",
						},
						{
							icon: RiSettings3Fill,
							label: "Plan Settings",
							href: "/admin/billing/plans",
						},
					],
					superAdminOnly: true,
				},
				{
					icon: RiSettings3Fill,
					label: "System Settings",
					isExpandable: true,
					subItems: [
						{
							icon: RiGlobalFill,
							label: "General Settings",
							href: "/admin/settings/general",
						},
						{
							icon: RiShieldFill,
							label: "Security Settings",
							href: "/admin/settings/security",
						},
						{
							icon: RiMailFill,
							label: "Email Templates",
							href: "/admin/settings/email-templates",
						},
						{
							icon: RiCalendarEventFill,
							label: "Maintenance Mode",
							href: "/admin/settings/maintenance",
							superAdminOnly: true,
						},
					],
				},
			],
		},
	];

const AdminSidebar = ({ user }: AdminSidebarProps) => {
	const [isCollapsed, setIsCollapsed] = useState(false);
	const [manuallyExpandedItems, setManuallyExpandedItems] = useState<string[]>(
		[]
	);
	const pathname = usePathname();

	const handleLogout = useCallback(() => {
		deleteCookie("authToken");
		window.location.href = "/";
	}, []);

	// Filter items based on user role
	const filteredSidebarGroups = useMemo(() => {
		return adminSidebarGroups.map((group) => ({
			...group,
			items: group.items
				.filter((item) => {
					if (item.superAdminOnly && user.globalRole !== "super_admin") {
						return false;
					}
					return true;
				})
				.map((item) => ({
					...item,
					subItems: item.subItems?.filter((subItem) => {
						if (subItem.superAdminOnly && user.globalRole !== "super_admin") {
							return false;
						}
						return true;
					}),
				})),
		}));
	}, [user.globalRole]);

	// Simplified and stable active route check
	const isActiveRoute = useCallback(
		(href: string) => {
			if (!href || !pathname) return false;
			if (href === "/admin") return pathname === href;
			return pathname.startsWith(href);
		},
		[pathname]
	);

	// Pre-calculate all routes that should be auto-expanded
	const autoExpandedItems = useMemo(() => {
		if (!pathname) return [];

		const itemsToExpand: string[] = [];

		filteredSidebarGroups.forEach((group) => {
			group.items.forEach((item) => {
				if (!item.isExpandable || !item.subItems) return;

				const checkSubItems = (
					subItems: AdminSidebarSubItem[],
					parentLevel: number = 1
				): boolean => {
					return subItems.some((subItem) => {
						if (subItem.href && isActiveRoute(subItem.href)) {
							return true;
						}
						if (subItem.subItems && subItem.subItems.length > 0) {
							const hasActiveNestedChild = checkSubItems(
								subItem.subItems,
								parentLevel + 1
							);
							if (hasActiveNestedChild) {
								itemsToExpand.push(`${subItem.label}-${parentLevel}`);
								return true;
							}
						}
						return false;
					});
				};

				if (checkSubItems(item.subItems)) {
					itemsToExpand.push(item.label);
				}
			});
		});

		return itemsToExpand;
	}, [pathname, filteredSidebarGroups, isActiveRoute]);

	const allExpandedItems = useMemo(() => {
		return Array.from(
			new Set([...autoExpandedItems, ...manuallyExpandedItems])
		);
	}, [autoExpandedItems, manuallyExpandedItems]);

	const isItemExpanded = useCallback(
		(itemLabel: string) => allExpandedItems.includes(itemLabel),
		[allExpandedItems]
	);

	const toggleExpanded = useCallback((itemLabel: string) => {
		setManuallyExpandedItems((prev) => {
			if (prev.includes(itemLabel)) {
				return prev.filter((item) => item !== itemLabel);
			} else {
				return [...prev, itemLabel];
			}
		});
	}, []);

	const renderSubItems = useCallback(
		(
			subItems: AdminSidebarSubItem[],
			level: number = 1,
			isMobile: boolean = false
		) => {
			return subItems.map((subItem) => (
				<div key={subItem.href || subItem.label}>
					<div
						className={cn(
							"w-full my-1 relative",
							level === 1 ? "pl-8" : level === 2 ? "pl-12" : "pl-16"
						)}
					>
						{subItem.href && !subItem.subItems ? (
							<Link href={subItem.href}>
								<Button
									variant="ghost"
									size="sm"
									className={cn(
										"w-full justify-start px-2 h-8 text-sm",
										isActiveRoute(subItem.href)
											? "font-medium hover:bg-secondary bg-secondary text-primary"
											: "hover:bg-secondary/90 text-muted-foreground hover:text-foreground"
									)}
								>
									<subItem.icon
										className={cn(
											"h-4 w-4",
											isCollapsed && !isMobile ? "mr-0" : "mr-2"
										)}
									/>
									{(!isCollapsed || isMobile) && (
										<span>
											{subItem.label}
											{subItem.badge && (
												<Badge variant="destructive" className="ml-2 text-xs">
													{subItem.badge}
												</Badge>
											)}
										</span>
									)}
									{isActiveRoute(subItem.href) && (
										<div className="absolute left-0 top-0 h-full w-1 bg-primary rounded-tr-lg rounded-br-lg" />
									)}
								</Button>
							</Link>
						) : subItem.href && subItem.subItems ? (
							<div className="space-y-1">
								<div className="flex items-center">
									<Link href={subItem.href} className="flex-1">
										<Button
											variant="ghost"
											size="sm"
											className={cn(
												"w-full justify-start px-2 h-8 text-sm",
												isActiveRoute(subItem.href)
													? "font-medium hover:bg-secondary bg-secondary text-primary"
													: "hover:bg-secondary/90 text-muted-foreground hover:text-foreground"
											)}
										>
											<subItem.icon
												className={cn(
													"h-4 w-4",
													isCollapsed && !isMobile ? "mr-0" : "mr-2"
												)}
											/>
											{(!isCollapsed || isMobile) && (
												<span>
													{subItem.label}
													{subItem.badge && (
														<Badge
															variant="destructive"
															className="ml-2 text-xs"
														>
															{subItem.badge}
														</Badge>
													)}
												</span>
											)}
										</Button>
									</Link>
									{(!isCollapsed || isMobile) && (
										<Button
											variant="ghost"
											size="sm"
											className="px-1 h-8 ml-1"
											onClick={() =>
												toggleExpanded(`${subItem.label}-${level}`)
											}
										>
											{isItemExpanded(`${subItem.label}-${level}`) ? (
												<FaAngleDown className="h-3 w-3" />
											) : (
												<FaAngleRight className="h-3 w-3" />
											)}
										</Button>
									)}
								</div>
								{(isActiveRoute(subItem.href) ||
									subItem.subItems.some(
										(child) => child.href && isActiveRoute(child.href)
									)) && (
									<div className="absolute left-0 top-0 h-full w-1 bg-primary rounded-tr-lg rounded-br-lg" />
								)}
							</div>
						) : (
							<Button
								variant="ghost"
								size="sm"
								className="w-full justify-start px-2 h-8 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/90"
								onClick={() => toggleExpanded(`${subItem.label}-${level}`)}
							>
								<subItem.icon
									className={cn(
										"h-4 w-4",
										isCollapsed && !isMobile ? "mr-0" : "mr-2"
									)}
								/>
								{(!isCollapsed || isMobile) && (
									<>
										<span>{subItem.label}</span>
										{subItem.subItems && (
											<div className="ml-auto">
												{isItemExpanded(`${subItem.label}-${level}`) ? (
													<FaAngleDown className="h-3 w-3" />
												) : (
													<FaAngleRight className="h-3 w-3" />
												)}
											</div>
										)}
									</>
								)}
							</Button>
						)}
					</div>
					{subItem.subItems && isItemExpanded(`${subItem.label}-${level}`) && (
						<div className="overflow-hidden">
							{renderSubItems(subItem.subItems, level + 1, isMobile)}
						</div>
					)}
				</div>
			));
		},
		[isActiveRoute, isCollapsed, isItemExpanded, toggleExpanded]
	);

	const SidebarContent = React.memo(
		({ isMobile = false }: { isMobile?: boolean }) => (
			<>
				<div className="p-4 h-16 flex items-center justify-between border-b">
					{(!isCollapsed || isMobile) && (
						<Link href="/admin">
							<div className="flex items-center gap-3">
								<Image
									src={siteConfig.logo}
									alt={siteConfig.name}
									width={32}
									height={32}
								/>
								<div className="flex flex-col items-start">
									<span className="text-xl font-bold">{siteConfig.name}</span>
									<span className="text-xs text-muted-foreground">
										{user.globalRole === "super_admin"
											? "Super Admin Panel"
											: "Admin Panel"}
									</span>
								</div>
							</div>
						</Link>
					)}
				</div>

				<ScrollArea className="flex-1">
					<nav className="space-y-2 p-2">
						{filteredSidebarGroups.map((group, index) => (
							<div key={group.name} className="space-y-1">
								{(!isCollapsed || isMobile) && (
									<div className="px-3 py-2 text-xs font-semibold text-primary/60 uppercase tracking-wider">
										{group.name}
									</div>
								)}
								{group.items.map((item) => (
									<div key={item.label}>
										<div className="w-full px-2 relative">
											{item.href && !item.isExpandable ? (
												<Link href={item.href}>
													<Button
														variant="ghost"
														className={cn(
															"w-full justify-start px-3 h-10",
															item.href && isActiveRoute(item.href)
																? "font-medium hover:bg-secondary bg-secondary text-primary"
																: "hover:bg-secondary/90"
														)}
													>
														<item.icon
															className={cn(
																"h-5 w-5",
																isCollapsed && !isMobile ? "mr-0" : "mr-3"
															)}
														/>
														{(!isCollapsed || isMobile) && (
															<span className="text-sm font-medium">
																{item.label}
																{item.badge && (
																	<Badge variant="destructive" className="ml-2">
																		{item.badge}
																	</Badge>
																)}
															</span>
														)}
														{item.href && isActiveRoute(item.href) && (
															<div className="absolute left-0 top-0 h-full w-1 bg-primary rounded-tr-lg rounded-br-lg" />
														)}
													</Button>
												</Link>
											) : (
												<Collapsible
													open={isItemExpanded(item.label)}
													onOpenChange={() => toggleExpanded(item.label)}
												>
													<CollapsibleTrigger asChild>
														<Button
															variant="ghost"
															className={cn(
																"w-full justify-start px-3 h-10",
																item.href && isActiveRoute(item.href)
																	? "font-medium hover:bg-secondary bg-secondary text-primary"
																	: "hover:bg-secondary/90"
															)}
														>
															<item.icon
																className={cn(
																	"h-5 w-5",
																	isCollapsed && !isMobile ? "mr-0" : "mr-3"
																)}
															/>
															{(!isCollapsed || isMobile) && (
																<>
																	<span className="text-sm font-medium">
																		{item.label}
																	</span>
																	{item.isExpandable && (
																		<div className="ml-auto">
																			{isItemExpanded(item.label) ? (
																				<FaAngleDown className="h-4 w-4" />
																			) : (
																				<FaAngleRight className="h-4 w-4" />
																			)}
																		</div>
																	)}
																</>
															)}
															{item.href && isActiveRoute(item.href) && (
																<div className="absolute left-0 top-0 h-full w-1 bg-primary rounded-tr-lg rounded-br-lg" />
															)}
														</Button>
													</CollapsibleTrigger>
													{item.subItems && (
														<CollapsibleContent className="space-y-1">
															<div className="overflow-hidden">
																{renderSubItems(item.subItems, 1, isMobile)}
															</div>
														</CollapsibleContent>
													)}
												</Collapsible>
											)}
										</div>
									</div>
								))}
							</div>
						))}
					</nav>
				</ScrollArea>

				<div className="px-3 py-4 border-t space-y-2">
					<Link href="/dashboard">
						<Button
							variant="ghost"
							className={cn("w-full justify-start hover:bg-secondary/90")}
						>
							<FaHome
								className={cn(
									"h-4 w-4",
									isCollapsed && !isMobile ? "mr-0" : "mr-3"
								)}
							/>
							{(!isCollapsed || isMobile) && (
								<span className="text-sm font-medium">Back to App</span>
							)}
						</Button>
					</Link>
					<Button
						variant="ghost"
						className={cn("w-full justify-start hover:bg-secondary/90")}
						onClick={handleLogout}
					>
						<RiLogoutCircleFill
							className={cn(
								"h-4 w-4",
								isCollapsed && !isMobile ? "mr-0" : "mr-3"
							)}
						/>
						{(!isCollapsed || isMobile) && (
							<span className="text-sm font-medium">Logout</span>
						)}
					</Button>
				</div>
			</>
		)
	);

	SidebarContent.displayName = "AdminSidebarContent";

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
					className="p-0 bg-background text-foreground w-72"
				>
					<SidebarContent isMobile={true} />
				</SheetContent>
			</Sheet>

			{/* Desktop Sidebar */}
			<motion.div
				className={cn(
					"fixed md:relative inset-y-0 h-full left-0 z-40 hidden md:flex flex-col bg-secondary/50 text-foreground border-r shadow-sm",
					isCollapsed ? "w-16" : "w-[280px]"
				)}
				animate={{ width: isCollapsed ? 64 : 280 }}
				transition={{ duration: 0.3, ease: "easeInOut" }}
			>
				<SidebarContent />
			</motion.div>
		</>
	);
};

export function adminSidebar({ user }: AdminSidebarProps) {
	return <AdminSidebar user={user} />;
}
