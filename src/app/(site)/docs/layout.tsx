import { Metadata } from "next";
import DocsNav from "./_components/docsNav";

export const metadata: Metadata = {
	title: "API Documentation | MooseMail",
	description: "Comprehensive documentation for the MooseMail API",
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
