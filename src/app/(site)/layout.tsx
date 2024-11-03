import Sidebar from "@/components/sidebar";
import Topbar from "@/components/topbar";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { ReactNode } from "react";

export default async function SiteLayout({
	children,
}: Readonly<{
	children: ReactNode;
}>) {
	const user = await getCurrentUser();

	if (!user) {
		return <div>Getting user...</div>;
	}

	return (
		<main className="w-full h-screen flex items-start flex-col md:flex-row bg-white">
			<Sidebar />
			<div className="w-full h-full flex flex-col">
				<Topbar user={user} />
				<div className="w-full h-full overflow-y-auto overflow-x-hidden bg-gray-100 flex flex-col px-2 sm:px-4 py-3 items-start">
					{children}
				</div>
			</div>
		</main>
	);
}
