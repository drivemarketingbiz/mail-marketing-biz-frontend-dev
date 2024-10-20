import Sidebar from "@/components/sidebar";
import { ReactNode } from "react";

export default async function SiteLayout({
	children,
}: Readonly<{
	children: ReactNode;
}>) {
	return (
		<main className="w-full h-screen flex items-start bg-secondary">
			<Sidebar />
			{children}
		</main>
	);
}
