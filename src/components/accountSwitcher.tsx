"use client";

import React from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser } from "@/providers/userProvider";
import { ChevronsUpDown } from "lucide-react";

export default function AccountSwitcher() {
	const { user, teams, teamMemberships, activeAccount, switchToAccount } =
		useUser();

	console.log("user", user);

	if (!user) return null;

	// Get the active account details
	const getActiveAccountDetails = () => {
		if (!activeAccount) return null;

		if (activeAccount.type === "user") {
			return {
				name: `${user.firstName} ${user.lastName ? user.lastName : ""}`,
				image: user.picture,
				email: user.email,
				initials: `${user.firstName[0]}${
					user.lastName ? user.lastName[0] : ""
				}`,
				type: "personal",
			};
		} else {
			// Find the team
			const team = teams.find((t) => t.id === activeAccount.id);
			if (!team) return null;

			// Check if user is the owner
			const isOwner =
				team.ownerId === user.id || (activeAccount as any).isOwnerAccount;

			return {
				name: team.name,
				image: null, // Teams don't have images
				email: null,
				initials: team.name.substring(0, 2).toUpperCase(),
				type: isOwner ? "owned" : "member",
			};
		}
	};

	const activeAccountDetails = getActiveAccountDetails();
	if (!activeAccountDetails) return null;

	// Group teams by ownership
	const ownedTeams = teams.filter((team) => team.ownerId === user.id);
	const memberTeams = teamMemberships.filter(
		(m) => !ownedTeams.some((t) => t.id === m.teamId)
	);

	const hasOwnedTeams = ownedTeams.length > 0;
	const hasMemberTeams = memberTeams.length > 0;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" className="flex items-center gap-2 px-2 py-1.5">
					<Avatar className="h-6 w-6">
						<AvatarImage
							src={activeAccountDetails.image || ""}
							alt={activeAccountDetails.name}
						/>
						<AvatarFallback>{activeAccountDetails.initials}</AvatarFallback>
					</Avatar>
					<div className="flex flex-col items-start">
						<span className="text-sm font-medium truncate max-w-[150px]">
							{activeAccountDetails.name}
						</span>
						<span className="text-xs text-muted-foreground">
							{activeAccountDetails.type === "personal"
								? "Personal Account"
								: activeAccountDetails.type === "owned"
								? "Team Owner"
								: "Team Member"}
						</span>
					</div>
					<ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-[200px]">
				<DropdownMenuLabel>Switch Account</DropdownMenuLabel>
				<DropdownMenuSeparator />

				{/* Personal Account */}
				<DropdownMenuItem
					className={`flex items-center gap-2 ${
						activeAccount?.type === "user" && activeAccount?.id === user.id
							? "bg-muted"
							: ""
					}`}
					onClick={() => switchToAccount("user", user.id)}
				>
					<Avatar className="h-6 w-6">
						<AvatarImage
							src={user.picture || ""}
							alt={`${user.firstName} ${user.lastName ? user.lastName : ""}`}
						/>
						<AvatarFallback>{`${user.firstName[0]}${
							user.lastName ? user.lastName[0] : ""
						}`}</AvatarFallback>
					</Avatar>
					<div className="flex flex-col">
						<span className="text-sm font-medium">{`${user.firstName} ${
							user.lastName ? user.lastName : ""
						}`}</span>
						<span className="text-xs text-muted-foreground">
							Personal Account
						</span>
					</div>
				</DropdownMenuItem>

				{/* Owned Teams */}
				{hasOwnedTeams && (
					<>
						<DropdownMenuSeparator />
						<DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
							Your Teams
						</DropdownMenuLabel>
						{ownedTeams.map((team) => (
							<DropdownMenuItem
								key={team.id}
								className={`flex items-center gap-2 ${
									activeAccount?.type === "team" &&
									activeAccount?.id === team.id
										? "bg-muted"
										: ""
								}`}
								onClick={() => switchToAccount("team", team.id)}
							>
								<Avatar className="h-6 w-6">
									<AvatarFallback>
										{team.name.substring(0, 2).toUpperCase()}
									</AvatarFallback>
								</Avatar>
								<div className="flex flex-col">
									<span className="text-sm font-medium">{team.name}</span>
									<span className="text-xs text-muted-foreground">
										Team Owner
									</span>
								</div>
							</DropdownMenuItem>
						))}
					</>
				)}

				{/* Member Teams */}
				{hasMemberTeams && (
					<>
						<DropdownMenuSeparator />
						<DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
							Member Teams
						</DropdownMenuLabel>
						{memberTeams.map((membership) => (
							<DropdownMenuItem
								key={membership.teamId}
								className={`flex items-center gap-2 ${
									activeAccount?.type === "team" &&
									activeAccount?.id === membership.teamId
										? "bg-muted"
										: ""
								}`}
								onClick={() => switchToAccount("team", membership.teamId)}
							>
								<Avatar className="h-6 w-6">
									<AvatarFallback>
										{membership.team?.name.substring(0, 2).toUpperCase()}
									</AvatarFallback>
								</Avatar>
								<div className="flex flex-col">
									<span className="text-sm font-medium">
										{membership.team?.name}
									</span>
									<span className="text-xs text-muted-foreground">
										Team Member
									</span>
								</div>
							</DropdownMenuItem>
						))}
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
