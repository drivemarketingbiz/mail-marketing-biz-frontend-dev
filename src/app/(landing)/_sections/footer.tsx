import { siteConfig } from "@/config/site";
import { FacebookIcon, Twitter } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
	return (
		<footer className="flex flex-col md:flex-row w-full gap-6 md:gap-10 items-start p-6 md:p-10 lg:p-20 text-primary border-t border-primary/20">
			<div className="flex flex-col items-start gap-4 w-full md:w-1/2 mb-6 md:mb-0">
				<div className="flex items-center justify-start gap-3">
					<Link href="/">
						<Image
							src="/images/logo.png"
							width={40}
							height={40}
							alt={siteConfig.name}
							className="transform transition duration-300 ease-in-out"
						/>
					</Link>
					<h1 className="font-bold text-2xl md:text-3xl">{siteConfig.name}.</h1>
				</div>
				<p className="font-light text-base md:text-lg max-w-lg">
					{siteConfig.description}
				</p>

				<div className="w-full flex items-start justify-start gap-4 flex-col">
					<h4 className="font-light text-sm md:text-base">
						© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
					</h4>

					<div className="flex gap-4 items-center">
						{socials.map((social, index) => (
							<Link key={index} href={social.href} className="text-base">
								{social.icon}
							</Link>
						))}
					</div>
				</div>
			</div>

			<div className="flex flex-col sm:flex-row gap-6 md:gap-10 justify-between w-full md:w-1/2">
				{links.map((link, index) => (
					<div key={index} className="flex flex-col gap-3">
						<h3 className="font-bold text-lg md:text-xl">{link.title}</h3>
						{link.links.map((link, index) => (
							<Link
								key={index}
								href={link.href}
								className="text-base md:text-base hover:underline"
							>
								{link.title}
							</Link>
						))}
					</div>
				))}
			</div>
		</footer>
	);
};

export default Footer;

const links = [
	{
		title: "Product",
		links: [
			{
				title: "Features",
				href: "/#features",
			},
			{
				title: "Pricing",
				href: "/#pricing",
			},
			{
				title: "How It Works",
				href: "/#how-it-works",
			},
			{
				title: "Integrations",
				href: "/integrations",
			},
		],
	},
	{
		title: "Solutions",
		links: [
			{
				title: "Lead Generation",
				href: "/solutions/lead-generation",
			},
			{
				title: "Email Verification",
				href: "/solutions/email-verification",
			},
			{
				title: "Cold Outreach",
				href: "/solutions/cold-outreach",
			},
			{
				title: "Domain Warmup",
				href: "/solutions/domain-warmup",
			},
		],
	},
	{
		title: "Resources",
		links: [
			{
				title: "Blog",
				href: "/blog",
			},
			{
				title: "Knowledge Base",
				href: "/knowledge-base",
			},
			{
				title: "API Documentation",
				href: "/api-docs",
			},
			{
				title: "Case Studies",
				href: "/case-studies",
			},
		],
	},
	{
		title: "Company",
		links: [
			{
				title: "About Us",
				href: "/about",
			},
			{
				title: "Careers",
				href: "/careers",
			},
			{
				title: "Contact",
				href: "/contact",
			},
			{
				title: "Partners",
				href: "/partners",
			},
		],
	},
];

const socials = [
	{
		title: "Facebook",
		href: "/",
		icon: <FacebookIcon />,
	},
	{
		title: "Twitter",
		href: "/",
		icon: <Twitter />,
	},
];
