"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
	{
		title: "Getting Started",
		links: [
			{ title: "Introduction", href: "/docs" },
			{ title: "Authentication", href: "/docs/authentication" },
			{ title: "API Keys", href: "/docs/api-keys" },
			{ title: "Rate Limits", href: "/docs/rate-limits" },
		],
	},
	{
		title: "Email Verification",
		links: [
			{ title: "Verify Single Email", href: "/docs/email-verification/single" },
			{ title: "Bulk Verification", href: "/docs/email-verification/bulk" },
			{ title: "Verification Status", href: "/docs/email-verification/status" },
		],
	},
	{
		title: "Data Scraping",
		links: [
			{ title: "Create Scraping Job", href: "/docs/scraping/create" },
			{ title: "Get Job Status", href: "/docs/scraping/status" },
			{ title: "List Jobs", href: "/docs/scraping/list" },
		],
	},
];

export default function DocsNav() {
	const pathname = usePathname();

	return (
		<nav className="w-64 bg-gray-50 p-6 h-full overflow-y-auto hidden lg:block">
			<div className="space-y-8">
				{navigation.map((section) => (
					<div key={section.title}>
						<h5 className="mb-3 font-semibold text-gray-900">
							{section.title}
						</h5>
						<div className="space-y-2">
							{section.links.map((link) => (
								<Link
									key={link.href}
									href={link.href}
									className={cn(
										"block text-sm text-gray-600 hover:text-primary",
										pathname === link.href && "text-primary font-medium"
									)}
								>
									{link.title}
								</Link>
							))}
						</div>
					</div>
				))}
			</div>
		</nav>
	);
}
