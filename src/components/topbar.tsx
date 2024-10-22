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
import { useState } from "react";
import { useRouter } from "next/navigation";
import { sidebarGroups } from "./sidebar";
import ProfileDropdown from "./profileDropdown";
import Upgrade from "./upgrade";

const Topbar = () => {
	const [open, setOpen] = useState(false);

	const user = {
		name: "John Doe",
		email: "john.doe@example.com",
		image: "https://example.com/john.jpg",
	};

	const isPro = false;

	const router = useRouter();

	const handleSearch = (command: string) => {
		setOpen(false);
		if (command.trim()) {
			router.push(command);
		}
	};
	return (
		<div className="w-full bg-white p-4 flex items-center justify-between border-b">
			<Button
				variant="default"
				className="justify-start text-left font-normal bg-gray-100 hover:bg-gray-200 text-primary w-[300px]"
				onClick={() => setOpen(true)}
			>
				<TbBasketSearch className="mr-2 h-4 w-4" />
				<span>Search...</span>
			</Button>

			<div className="flex items-center justify-center gap-4">
				{!isPro && <Upgrade />}
				<p className="text-sm font-medium">Hi, {user.name} 👋</p>
				<ProfileDropdown user={user} isPro={isPro} />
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
									<item.icon className="mr-2 h-5 w-5" />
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
