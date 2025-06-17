"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { HelpCircle, LogOutIcon, ArrowLeft } from "lucide-react";
import { useUser } from "@/providers/userProvider";
import { useRouter } from "next/navigation";
import { deleteCookie } from "cookies-next";
import Image from "next/image";
import { siteConfig } from "@/config/site";

export default function BrandPromiseLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const { user } = useUser();
	const router = useRouter();

	const handleLogout = () => {
		deleteCookie("authToken");
		router.push("/");
	};

	const handleBack = () => {
		router.push("/onboarding");
	};

	return (
		<main className="w-full h-screen flex flex-col items-start justify-start overflow-hidden">
			<div className="w-full px-10 py-3 flex items-center justify-between gap-4 bg-white border-b">
				<div className="flex items-center gap-2">
					<Image
						src={siteConfig.logo}
						alt={siteConfig.name}
						width={32}
						height={32}
					/>
					<h1 className="text-2xl font-bold">{siteConfig.name}</h1>
				</div>

				<div className="flex items-center justify-end gap-2">
					<p className="text-sm font-medium">Login as - {user?.email}</p> |
					<Button variant="ghost" size="sm">
						<HelpCircle className="w-3 h-3 mr-2" />
						Support
					</Button>{" "}
					|
					<Button
						variant="ghost"
						size="sm"
						onClick={handleLogout}
						icon={<LogOutIcon className="w-3 h-3" />}
					>
						Logout
					</Button>
				</div>
			</div>

			<div className="w-full h-full flex-grow flex items-center justify-center overflow-auto bg-gray-50">
				{children}
			</div>
		</main>
	);
}
