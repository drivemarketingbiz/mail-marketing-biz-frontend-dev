"use client";

import { useRouter } from "next/navigation";
import { useUser } from "@/providers/userProvider";
import { adminSidebar } from "@/components/admin/sidebar";
import { adminHeader } from "@/components/admin/header";
import { toast } from "sonner";

export default function AdminLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { user, isLoading } = useUser();
	const router = useRouter();

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
			</div>
		);
	}

	if (!user) {
		return null;
	}

	if (user.globalRole !== "admin" && user.globalRole !== "super_admin") {
		toast.error("Access denied. Admin privileges required.");
		router.push("/dashboard");
		return null;
	}

	if (user.isSuspended) {
		toast.error("Your account has been suspended.");
		router.push("/dashboard");
		return null;
	}

	return (
		<div className="flex h-screen bg-gray-50">
			{adminSidebar({ user })}
			<div className="flex-1 flex flex-col overflow-hidden">
				{adminHeader({ user })}
				<main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
					{children}
				</main>
			</div>
		</div>
	);
}
