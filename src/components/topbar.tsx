"use client";

import { TbBasketSearch } from "react-icons/tb";
import { Button } from "./ui/button";
import {
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { sidebarGroups } from "./sidebar";
import ProfileDropdown from "./profileDropdown";
import Upgrade from "./upgrade";
import { User } from "@/lib/getCurrentUser";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ClipLoader } from "react-spinners";
import { setCookie } from "cookies-next";
import { Badge } from "./ui/badge";
import { SubscriptionWithPlan } from "@/interfaces/billing";

const Topbar = () => {
	const [open, setOpen] = useState(false);

	const { data: userData, isFetching: fetchingUser } = useApiQuery<
		Response<User>
	>(["user"], "/users/me");

	const { data: activeSubscription } = useApiQuery<
		Response<SubscriptionWithPlan>
	>(["subscription"], "/billing/subscription");

	const isFreePlan =
		!activeSubscription?.data || activeSubscription.data.plan.type === "free";

	const router = useRouter();

	const handleSearch = (command: string) => {
		setOpen(false);
		if (command.trim()) {
			router.push(command);
		}
	};

	useEffect(() => {
		if (!userData?.data && !fetchingUser) {
			setCookie("authToken", "");
			window.location.href = "/sign-in";
		}
	}, [userData, fetchingUser]);

	return (
		<div className="w-full bg-white p-2 sm:p-4 flex items-center justify-between border-b">
			<div className="flex-1 max-w-xl pl-14 md:pl-0">
				<Button
					variant="default"
					className="justify-start text-left font-normal bg-gray-100 hover:bg-gray-200 text-primary w-full max-w-[300px]"
					onClick={() => setOpen(true)}
				>
					<TbBasketSearch className="mr-2 h-4 w-4" />
					<span className="hidden sm:inline">Search...</span>
				</Button>
			</div>

			<div className="flex items-center justify-end gap-2 sm:gap-4">
				{isFreePlan ? (
					<Upgrade />
				) : (
					<Badge
						className="text-xs sm:text-sm font-medium cursor-pointer"
						onClick={() => router.push("/billing")}
					>
						{activeSubscription?.data?.plan.type} Plan
					</Badge>
				)}
				{fetchingUser ? (
					<ClipLoader size={13} />
				) : (
					<p className="text-xs sm:text-sm font-medium hidden lg:block">
						Hi, {userData?.data?.firstName} 👋
					</p>
				)}
				<ProfileDropdown user={userData?.data!} isPro={!isFreePlan} />
			</div>

			<CommandDialog open={open} onOpenChange={setOpen}>
				<CommandInput placeholder="Type a command or search..." />
				<CommandList>
					<CommandEmpty>No results found.</CommandEmpty>
					{sidebarGroups.map((group) => (
						<CommandGroup key={group.name} heading={group.name}>
							{group.items.map((item) => (
								<CommandItem
									key={item.href}
									onSelect={() => handleSearch(item.href)}
								>
									<item.icon className="mr-2 h-5 w-4" />
									{item.label}
								</CommandItem>
							))}
						</CommandGroup>
					))}
				</CommandList>
			</CommandDialog>
		</div>
	);
};

export default Topbar;
