import { redirect } from "next/navigation";
import { ReactNode } from "react";

export default function SiteLayout({
	children,
}: Readonly<{
	children: ReactNode;
}>) {
	redirect("/sign-in");
	return <main className="w-full h-screen overflow-y-auto">{children}</main>;
}
