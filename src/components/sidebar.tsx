"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
	ChevronLeftIcon,
	ChevronRightIcon,
	CubeIcon,
	DiscordLogoIcon,
	ExitIcon,
	GearIcon,
	HamburgerMenuIcon,
	LightningBoltIcon,
	MixIcon,
	PieChartIcon,
	Cross1Icon,
} from "@radix-ui/react-icons";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { siteConfig } from "@/config/site";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "./ui/button";
import { deleteCookie } from "cookies-next";
import Image from "next/image";
import { KeyIcon } from "lucide-react";

type MenuItem = {
	title: string;
	href: string;
	icon: React.ReactNode;
};

const links: MenuItem[] = [
	{ title: "My Series", href: "/series", icon: <MixIcon /> },
	{ title: "Create Series", href: "/create-series", icon: <CubeIcon /> },
	{ title: "Billing", href: "/billing", icon: <PieChartIcon /> },
	{ title: "Account Settings", href: "/account-settings", icon: <GearIcon /> },
	{
		title: "API Keys",
		href: "/developers",
		icon: <KeyIcon className="w-4 h-4" />,
	},
];

const Sidebar: React.FC = () => {
	const [open, setOpen] = useState(true);
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	const { user, subscription } = {
		user: {
			picture: "",
			firstName: "",
			lastName: "",
			email: "",
		},
		subscription: { tier: "free" },
	};

	const path = usePathname();

	useEffect(() => {
		const handleResize = () => {
			if (window.innerWidth >= 768) {
				setMobileMenuOpen(false);
			}
		};

		handleResize();
		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	const isActive = (href: string) => path === href;

	const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

	const handleLogout = () => {
		deleteCookie("authToken");
		deleteCookie("userId");
		window.location.reload();
	};

	const SidebarContent = ({ mobile = false }) => (
		<div className="flex flex-col items-start w-full gap-2">
			{links.map((link, index) => (
				<Link
					href={link.href}
					key={index}
					className={`w-full ${
						isActive(link.href) ? "bg-white border" : ""
					} rounded-lg p-2 flex items-center gap-3 hover:bg-white hover:border-secondary border border-transparent transition-all`}
					onClick={() => mobile && setMobileMenuOpen(false)}
				>
					<div className="flex items-center gap-3 cursor-pointer">
						<div>{link.icon}</div>
						{(open || mobile) && (
							<p className="md:text-lg font-medium">{link.title}</p>
						)}
					</div>
				</Link>
			))}
		</div>
	);

	const UserSection = ({ mobile = false }) => (
		<div
			className={`w-full flex flex-col items-start gap-5 bg-white mt-auto ${
				open || mobile ? "p-4 rounded-xl" : "p-0 rounded-full"
			}`}
		>
			<div className="flex items-center justify-start w-full gap-2">
				<Avatar>
					<AvatarImage src={user?.picture} />
					<AvatarFallback>
						{user?.firstName.charAt(0)}
						{user?.lastName ? user?.lastName.charAt(0) : ""}
					</AvatarFallback>
				</Avatar>

				{(open || mobile) && (
					<div className="flex w-full items-start flex-col">
						<div className="flex items-center justify-between w-full gap-2">
							<h5 className="text-base font-semibold">
								{user?.firstName.split(" ")[0]}
							</h5>
						</div>
						<p className="text-sm font-normal text-gray-300">{user?.email}</p>
					</div>
				)}
			</div>
			{(open || mobile) && (
				<div className="w-full flex flex-col gap-1">
					<Link href="/billing">
						<Button
							variant="outline"
							className="flex items-center justify-center gap-2 rounded-xl capitalize w-full py-6 hover:bg-black/50"
						>
							<LightningBoltIcon />
							{subscription?.tier === "free"
								? "Upgrade to pro"
								: `You are on ${subscription?.tier}`}
						</Button>
					</Link>
					<Button
						variant="link"
						className="flex items-center justify-center gap-2 rounded-xl w-full py-6 hover:bg-black/50"
						onClick={handleLogout}
					>
						<ExitIcon />
						Logout
					</Button>
				</div>
			)}
		</div>
	);

	return (
		<>
			{/* Mobile Header */}
			<div className="md:hidden flex justify-between items-center p-4 bg-background w-full">
				<Link href="/">
					<div className="flex items-center gap-3">
						<Image
							src="/images/logo.png"
							alt="QuickReels"
							width={50}
							height={50}
						/>
						<h1 className="text-2xl font-semibold">{siteConfig.name}</h1>
					</div>
				</Link>
				<Button size="icon" onClick={toggleMobileMenu}>
					<HamburgerMenuIcon className="h-6 w-6" />
				</Button>
			</div>

			{/* Mobile Menu */}
			<AnimatePresence>
				{mobileMenuOpen && (
					<motion.div
						initial={{ opacity: 0, x: -300 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: -300 }}
						className="fixed inset-0 bg-background z-50 md:hidden"
					>
						<div className="flex flex-col h-full p-4">
							<div className="flex justify-between items-center mb-8">
								<Link href="/">
									<div className="flex items-center gap-3">
										<DiscordLogoIcon className="h-8 w-8 text-emerald-400" />
										<h1 className="text-2xl font-semibold">
											{siteConfig.name}
										</h1>
									</div>
								</Link>
								<Button variant="ghost" size="icon" onClick={toggleMobileMenu}>
									<Cross1Icon className="h-6 w-6" />
								</Button>
							</div>
							<SidebarContent mobile />
							<UserSection mobile />
						</div>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Desktop Sidebar */}
			<motion.div
				className={`hidden md:block bg-secondary h-full ${
					open ? "min-w-[280px]" : "w-fit"
				} relative`}
				animate={{ width: open ? 320 : "fit-content" }}
				transition={{ duration: 0.3, ease: "easeInOut" }}
			>
				<div className="flex flex-col p-4 h-full w-full justify-between items-start">
					<div className="flex flex-col items-start gap-8 h-full w-full">
						<div className="w-full flex items-center justify-between">
							{open && (
								<Link href="/">
									<motion.div
										className="w-full flex items-center gap-3"
										animate={{ opacity: open ? 1 : 0 }}
										transition={{ duration: 0.2, delay: open ? 0.1 : 0 }}
									>
										<Image
											src="/images/logo.png"
											alt={siteConfig.name}
											width={30}
											height={30}
										/>
										<h1 className="text-2xl font-semibold">
											{siteConfig.name}
										</h1>
									</motion.div>
								</Link>
							)}

							<div
								className="rounded-md w-8 h-7 flex items-center justify-center bg-white border cursor-pointer"
								onClick={() => setOpen(!open)}
							>
								{open ? (
									<ChevronLeftIcon className="h-4 w-4" />
								) : (
									<ChevronRightIcon className="h-4 w-4" />
								)}
							</div>
						</div>
						<SidebarContent />
						<UserSection />
					</div>
				</div>
			</motion.div>
		</>
	);
};

export default Sidebar;
