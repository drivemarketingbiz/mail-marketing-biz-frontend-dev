"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FaCrown } from "react-icons/fa6";

interface User {
	name: string;
	email: string;
	image: string;
}

const ProfileDropdown = ({ user, isPro }: { user: User; isPro?: boolean }) => {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					className={`relative z-10 h-8 w-8 rounded-full`}
				>
					{isPro && (
						<FaCrown className="absolute -top-4 right-[6px] z-50 h-5 w-5 text-yellow-400" />
					)}
					<Avatar className="h-8 w-8">
						<AvatarImage src={user?.image!} alt={user?.email!} />
						<AvatarFallback>
							{user?.email
								?.split(" ")
								.map((n: any) => n[0]?.toUpperCase() + n[1]?.toUpperCase())}
						</AvatarFallback>
					</Avatar>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-56" align="end" forceMount>
				<DropdownMenuLabel className="font-normal">
					<div className="flex flex-col space-y-1">
						<p className="flex items-center justify-between gap-2 text-sm font-medium leading-none">
							{user?.name}
							{isPro && (
								<span className="text-xs font-semibold text-primary">Pro</span>
							)}
						</p>
						<p className="text-xs leading-none text-muted-foreground">
							{user?.email}
						</p>
					</div>
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<Link href="/dashboard">
						<DropdownMenuItem>Dashboard</DropdownMenuItem>
					</Link>
					<Link href="/documents">
						<DropdownMenuItem>Documents</DropdownMenuItem>
					</Link>
					<Link href="/research-helper">
						<DropdownMenuItem>Research Helper</DropdownMenuItem>
					</Link>
					<Link href="/citation-library">
						<DropdownMenuItem>Citation Library</DropdownMenuItem>
					</Link>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={() => {}}>
					Log out
					<DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};

export default ProfileDropdown;
