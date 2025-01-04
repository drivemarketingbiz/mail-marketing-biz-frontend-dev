import { Metadata } from "next";
import DocsNav from "./_components/docsNav";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `API Documentation | ${siteConfig.name}`,
	description: `Comprehensive documentation for the ${siteConfig.name} API`,
};

export default function DocsLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="flex h-screen relative">
			<DocsNav />
			<div className="flex-1 px-4 py-6 lg:px-8">{children}</div>
		</div>
	);
}
