"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { motion } from "framer-motion";
import { RiLogoutCircleLine } from "react-icons/ri";
import { RiMenuFill } from "react-icons/ri";
import { deleteCookie } from "cookies-next";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { siteConfig } from "@/config/site";
import { TbHomeFilled, TbMessageFilled } from "react-icons/tb";
import {
	MdAttachEmail,
	MdOutlineAutoMode,
	MdOutlineImportContacts,
	MdEmail,
	MdMarkEmailRead,
	MdChecklist,
} from "react-icons/md";
import { SiFormstack, SiScrapbox } from "react-icons/si";
import { IoSettings, IoColorPaletteOutline } from "react-icons/io5";
import {
	FaAngleRight,
	FaAngleDown,
	FaUsers,
	FaCalendarAlt,
	FaList,
} from "react-icons/fa";
import { HelpCircle } from "lucide-react";
import { BiSolidLeaf } from "react-icons/bi";
import { BsFunnelFill } from "react-icons/bs";
import Image from "next/image";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { User } from "@/lib/getCurrentUser";
import { useUser } from "@/providers/userProvider";

type SidebarSubItem = {
	icon: React.ComponentType<any>;
	label: string;
	href: string;
	badge?: number | undefined;
	subItems?: SidebarSubItem[];
};

type SidebarItem = {
	icon: React.ComponentType<any>;
	label: string;
	href?: string;
	badge?: number | undefined;
	subItems?: SidebarSubItem[];
	isExpandable?: boolean;
};

export const sidebarGroups: { name: string; items: SidebarItem[] }[] = [
	{
		name: "Main",
		items: [
			{
				icon: TbHomeFilled,
				label: "Dashboard",
				href: "/dashboard",
			},
		],
	},
	{
		name: "Business",
		items: [
			{
				icon: BiSolidLeaf,
				label: "Leads",
				isExpandable: true,
				subItems: [
					{
						icon: MdOutlineImportContacts,
						label: "Contacts",
						href: "/contacts",
					},
					{
						icon: TbMessageFilled,
						label: "Conversations",
						href: "/conversations",
					},
					{
						icon: FaCalendarAlt,
						label: "Calendar",
						href: "/calendar",
						subItems: [
							{ icon: FaUsers, label: "Teams", href: "/teams" },
							{ icon: FaList, label: "Meetings", href: "/meetings" },
						],
					},
				],
			},
			{
				icon: BsFunnelFill,
				label: "Funnel",
				isExpandable: true,
				subItems: [
					{ icon: SiFormstack, label: "Forms", href: "/lead-forms" },
					{ icon: SiScrapbox, label: "Lead Pages", href: "/scraping" },
					{
						icon: MdEmail,
						label: "Campaigns",
						href: "/email-campaign",
						subItems: [
							{
								icon: MdOutlineAutoMode,
								label: "Email Warmup",
								href: "/warmup",
							},
						],
					},
				],
			},
		],
	},
	{
		name: "Tools",
		items: [
			{ icon: MdMarkEmailRead, label: "Verify Email", href: "/verify-email" },
			{ icon: MdAttachEmail, label: "Connect Email", href: "/connect-email" },
		],
	},
	{
		name: "System",
		items: [
			{
				icon: IoSettings,
				label: "Settings",
				isExpandable: true,
				subItems: [
					{
						icon: IoColorPaletteOutline,
						label: "Style Guide",
						href: "/style-guide",
					},
					{ icon: IoSettings, label: "General Settings", href: "/settings" },
				],
			},
			{ icon: HelpCircle, label: "Support Center", href: "/support" },
		],
	},
];

const Sidebar = () => {
	const [isCollapsed, setIsCollapsed] = useState(false);
	const [manuallyExpandedItems, setManuallyExpandedItems] = useState<string[]>(
		[]
	);
	const pathname = usePathname();
	const { user } = useUser();

	const toggleSidebar = useCallback(
		() => setIsCollapsed(!isCollapsed),
		[isCollapsed]
	);

	const handleLogout = useCallback(() => {
		deleteCookie("authToken");
		window.location.href = "/";
	}, []);

	const { data: userData } = useApiQuery<Response<User>>(["user"], "/users/me");

	// Memoize the updated sidebar groups to prevent recalculation on every render
	const updatedSidebarGroups = useMemo(() => {
		return sidebarGroups.map((group) => {
			if (
				userData?.data?.email !== "jb@marketing.biz" &&
				userData?.data?.email !== "Jb@marketing.biz"
			) {
				return {
					...group,
					items: group.items
						.map((item) => ({
							...item,
							subItems:
								item.subItems?.filter(
									(subItem) => subItem.label !== "Lead Pages"
								) || [],
						}))
						.filter((item) => item.label !== "Lead Pages"),
				};
			}
			return group;
		});
	}, [userData?.data?.email]);

	// Simplified and stable active route check
	const isActiveRoute = useCallback(
		(href: string) => {
			if (!href || !pathname) return false;
			if (href === "/") return pathname === href;
			return pathname.startsWith(href);
		},
		[pathname]
	);

	// Pre-calculate all routes that should be auto-expanded (stable calculation)
	const autoExpandedItems = useMemo(() => {
		if (!pathname) return [];

		const itemsToExpand: string[] = [];

		// Check each main item and their nested structure
		updatedSidebarGroups.forEach((group) => {
			group.items.forEach((item) => {
				if (!item.isExpandable || !item.subItems) return;

				// Check if any sub-item or nested item has an active route
				const checkSubItems = (
					subItems: SidebarSubItem[],
					parentLevel: number = 1
				): boolean => {
					return subItems.some((subItem) => {
						// Check direct sub-item
						if (subItem.href && isActiveRoute(subItem.href)) {
							return true;
						}

						// Check nested items (sub-sub items)
						if (subItem.subItems && subItem.subItems.length > 0) {
							const hasActiveNestedChild = checkSubItems(
								subItem.subItems,
								parentLevel + 1
							);
							if (hasActiveNestedChild) {
								// If a nested child is active, expand this sub-item too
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
	}, [pathname, updatedSidebarGroups, isActiveRoute]);

	// Simple combination of auto + manual (no complex logic)
	const allExpandedItems = useMemo(() => {
		return Array.from(
			new Set([...autoExpandedItems, ...manuallyExpandedItems])
		);
	}, [autoExpandedItems, manuallyExpandedItems]);

	// Simple check function
	const isItemExpanded = useCallback(
		(itemLabel: string) => allExpandedItems.includes(itemLabel),
		[allExpandedItems]
	);

	// Simple toggle function
	const toggleExpanded = useCallback((itemLabel: string) => {
		setManuallyExpandedItems((prev) => {
			if (prev.includes(itemLabel)) {
				return prev.filter((item) => item !== itemLabel);
			} else {
				return [...prev, itemLabel];
			}
		});
	}, []);

	// Show active team badge if user is in a team context
	const activeTeamBadge = useMemo(() => {
		return user?.activeTeam ? (
			<Badge variant="outline" className="ml-2 text-xs">
				{user.activeTeam.name}
			</Badge>
		) : null;
	}, [user?.activeTeam]);

	const renderSubItems = useCallback(
		(
			subItems: SidebarSubItem[],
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
							// Simple link without sub-items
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
									{isActiveRoute(subItem.href) && !isCollapsed && (
										<FaAngleRight className="h-2 w-2 ml-auto" />
									)}
								</Button>
							</Link>
						) : subItem.href && subItem.subItems ? (
							// Link with sub-items (clickable parent with expandable children)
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
								{/* Show active indicator if this item or any child is active */}
								{(isActiveRoute(subItem.href) ||
									subItem.subItems.some(
										(child) => child.href && isActiveRoute(child.href)
									)) && (
									<div className="absolute left-0 top-0 h-full w-1 bg-primary rounded-tr-lg rounded-br-lg" />
								)}
							</div>
						) : (
							// Expandable item without direct link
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
					{/* Render sub-sub items */}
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
					{/* {!isMobile && (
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
					)} */}
				</div>

				<ScrollArea className="flex-1">
					<nav className="space-y-2 p-2">
						{updatedSidebarGroups.map((group, index) => (
							<div key={group.name} className="space-y-1">
								{(!isCollapsed || isMobile) && (
									<div className="px-3 py-2 text-xs font-semibold text-primary/60 uppercase tracking-wider">
										{group.name}
										{group.name === "Teams" && activeTeamBadge}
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

				<div className="px-3 py-4 border-t">
					<Button
						variant="ghost"
						className={cn("w-full justify-start hover:bg-secondary/90")}
						onClick={handleLogout}
					>
						<RiLogoutCircleLine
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

	SidebarContent.displayName = "SidebarContent";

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

export default Sidebar;
