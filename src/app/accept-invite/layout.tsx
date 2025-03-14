import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { Suspense } from "react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
	title: "Team Invitation | Mail Marketing Biz",
	description: "Accept your team invitation to join Mail Marketing Biz",
};

export default function AcceptInviteLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className={inter.className}>
				<ThemeProvider
					attribute="class"
					defaultTheme="system"
					enableSystem
					disableTransitionOnChange
				>
					<main>
						<Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
					</main>
					<Toaster />
				</ThemeProvider>
			</body>
		</html>
	);
}
