"use client";

import { ArrowRightIcon, HamburgerMenuIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

type link = {
	label: string;
	href: string;
};

const links: link[] = [
	{
		label: "App",
		href: "/dashboard",
	},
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
];

const Navbar = () => {
	const [toggle, setToggle] = useState(false);

	return (
		<nav className="flex items-center justify-between py-6 px-20 w-full z-50 mx-auto absolute top-0 left-1/2 transform -translate-x-1/2">
			<div className="flex items-center justify-start gap-10">
				<Link href="/">
					<Image src="/images/logo.png" width={150} height={150} alt="logo" />
				</Link>
				<div className="items-center justify-end md:flex hidden gap-5">
					{links.map((link) => (
						<>
							<Link
								key={link.label}
								href={link.href}
								className="text-md font-semibold text-gray-600 hover:underline"
							>
								{link.label}
							</Link>

							{links.indexOf(link) !== links.length - 1 && (
								<span className="text-md font-semibold text-gray-600">/</span>
							)}
						</>
					))}
				</div>
			</div>
			<div className="md:flex hidden items-center justify-center gap-3">
				<Link href="/sign-in">
					<Button variant="link" className="text-white">
						Sign in
					</Button>
				</Link>
				<Link href="/sign-up">
					<Button className="bg-gray-900 hover:bg-slate-950 flex items-center justify-center gap-2">
						Sign up
						<ArrowRightIcon />
					</Button>
				</Link>
			</div>
			<div className="md:hidden flex flex-1 justify-end items-center gap-4">
				<HamburgerMenuIcon onClick={() => setToggle(!toggle)} />
				<Button>
					<Link href="/auth/signin">Try Free</Link>
				</Button>
				<div
					className={`${
						!toggle ? "hidden" : "flex"
					} p-6 bg-white absolute top-[60px] right-[40px] mx-4 my-2 min-w-[180px] rounded-lg sidebar border`}
				>
					<ul className="list-none flex justify-start items-start flex-1 flex-col">
						{links.map((nav, index) => (
							<li
								key={nav.label}
								className={`font-medium cursor-pointer text-[16px]
									"text-dimWhite"
								 ${index === links.length - 1 ? "mb-0" : "mb-4"}`}
							>
								<a href={nav.href}>{nav.label}</a>
							</li>
						))}
					</ul>
				</div>
			</div>
		</nav>
	);
};

export default Navbar;
