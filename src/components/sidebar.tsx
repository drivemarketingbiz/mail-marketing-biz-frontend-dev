"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
	ChevronLeftIcon,
	ChevronRightIcon,
	CrumpledPaperIcon,
	DashboardIcon,
	DiscordLogoIcon,
	GearIcon,
	LayersIcon,
	PieChartIcon,
} from "@radix-ui/react-icons";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

type MenuItem = {
	title: string;
	href: string;
	icon: React.ReactNode;
};

const links: MenuItem[] = [
	{
		title: "Dashboard",
		href: "/dashboard",
		icon: <DashboardIcon />,
	},
	{
		title: "My Files",
		href: "/files",
		icon: <LayersIcon />,
	},
	{
		title: "Recycle Bin",
		href: "/my-content",
		icon: <CrumpledPaperIcon />,
	},
	{
		title: "Chatbot Settings",
		href: "/starred",
		icon: <DiscordLogoIcon />,
	},
	{
		title: "Billing",
		href: "/billing",
		icon: <PieChartIcon />,
	},
	{
		title: "Account Settings",
		href: "/settings",
		icon: <GearIcon />,
	},
];
const Sidebar: React.FC = () => {
	const [open, setOpen] = useState(true);

	const path = usePathname();

	const isActive = (href: string) => {
		if (href === path) {
			return true;
		}
		return false;
	};

	return (
		<motion.div
			className={`h-full ${open ? "min-w-[300px]" : "w-fit"} relative bg-white`}
			animate={{ width: open ? 300 : "fit-content" }}
			transition={{ duration: 0.3, ease: "easeInOut" }}
		>
			<div className="flex flex-col p-4 h-full w-full justify-between items-start">
				<div className="flex flex-col items-start gap-8 h-full w-full">
					<div className="w-full flex items-center justify-between">
						{open && (
							<motion.div
								className="w-full flex items-center gap-3"
								animate={{ opacity: open ? 1 : 0 }}
								transition={{ duration: 0.2, delay: open ? 0.1 : 0 }}
							>
								<div className="w-12 h-12 bg-gradient-to-br from-yellow-200 via-green-200 to-green-500 rounded-lg border border-gray-300"></div>
								<p className="text-base font-semibold">Muhammad Salman</p>
							</motion.div>
						)}

						<div
							className="rounded-md w-8 h-7 hidden md:flex items-center justify-center bg-secondary shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)] cursor-pointer"
							onClick={() => {
								setOpen(!open);
							}}
						>
							{open ? (
								<ChevronLeftIcon className="h-4 w-4" />
							) : (
								<ChevronRightIcon className="h-4 w-4" />
							)}
						</div>
					</div>
					<div className="flex flex-col items-start w-full gap-1">
						{links.map((link, index) => (
							<Link
								href={link.href}
								key={index}
								className={`
									w-full ${
										isActive(link.href) ? "bg-secondary text-black" : ""
									} rounded-lg p-2 flex items-center gap-3 hover:bg-secondary hover:text-black transition-all
										`}
							>
								<div
									key={index}
									className="flex items-center gap-3 cursor-pointer"
								>
									<div>{link.icon}</div>
									{open && (
										<p className="md:text-md font-semibold">{link.title}</p>
									)}
								</div>
							</Link>
						))}
					</div>
				</div>
			</div>
		</motion.div>
	);
};

export default Sidebar;
