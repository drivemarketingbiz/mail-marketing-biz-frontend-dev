import { ReactNode } from "react";

export default function SiteLayout({
	children,
}: Readonly<{
	children: ReactNode;
}>) {
	return (
		<main className="w-full h-screen overflow-y-auto">
			{children}
		</main>
	);
}
