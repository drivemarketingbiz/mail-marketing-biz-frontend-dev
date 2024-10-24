"use client";

import { ArrowTopRightIcon, HamburgerMenuIcon } from "@radix-ui/react-icons";
import { Fragment, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";

type link = {
	label: string;
	href: string;
};

const links: link[] = [
	{
		label: "Features",
		href: "/#features",
	},
	{
		label: "How It Works",
		href: "/#how-it-works",
	},
	{
		label: "Pricing",
		href: "/#pricing",
	},
	{
		label: "Blog",
		href: "/#blog",
	},
];

const Navbar = () => {
	const [toggle, setToggle] = useState(false);
	return (
		<nav className="flex items-center justify-between w-full mx-auto px-5 py-3 relative bg-[#DEF4C6] rounded-full">
			<div className="grid grid-cols-3 w-full gap-4">
				<Link href="/">
					<Image
						src="/images/logo.png"
						width={40}
						height={40}
						alt={siteConfig.name}
						className="transform transition duration-300 ease-in-out"
					/>
				</Link>
				<div className="items-center justify-center hidden lg:flex gap-10">
					{links.map((link) => (
						<Fragment key={link.label}>
							<Link
								href={link.href}
								className="text-sm lg:text-base font-medium text-primary hover:underline"
							>
								{link.label}
							</Link>
						</Fragment>
					))}
				</div>
				<div className="hidden lg:flex items-center justify-end gap-3">
					<Link href="/sign-in">
						<Button variant="link">Sign In</Button>
					</Link>
					<Link href="/sign-up">
						<Button className="flex items-center gap-2">
							Get Started
							<ArrowTopRightIcon />
						</Button>
					</Link>
				</div>
			</div>
			<div className="lg:hidden flex items-center gap-4">
				<Button variant="ghost" size="icon" onClick={() => setToggle(!toggle)}>
					<HamburgerMenuIcon className="h-6 w-6" />
				</Button>
			</div>
		</nav>
	);
};

export default Navbar;
