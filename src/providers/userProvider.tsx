"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "@/lib/getCurrentUser";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Team, TeamMember } from "@/interfaces/team";
import { setCookie } from "cookies-next";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";

interface UserContextType {
	user: User | null;
	isLoading: boolean;
	teams: Team[];
	teamMemberships: TeamMember[];
	activeAccount: {
		type: "user" | "team";
		id: string;
		isOwnerAccount: boolean;
	} | null;
	switchToAccount: (type: "user" | "team", id: string) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
	const { token } = useAuth();
	const queryClient = useQueryClient();
	const [activeAccount, setActiveAccount] = useState<{
		type: "user" | "team";
		id: string;
		isOwnerAccount: boolean;
	} | null>(null);

	// Fetch current user
	const { data: userData, isFetching: fetchingUser } = useApiQuery<
		Response<User>
	>(["user"], "/users/me", {
		enabled: !!token,
	});

	// Fetch user's teams
	const { data: teamsData, isFetching: fetchingTeams } = useApiQuery<
		Response<Team[]>
	>(["teams"], "/teams", {
		enabled: !!token && !!userData?.data,
	});

	// Fetch user's team memberships
	const { data: teamMembershipsData, isFetching: fetchingTeamMemberships } =
		useApiQuery<Response<TeamMember[]>>(
			["teamMemberships"],
			"/teams/memberships",
			{
				enabled: !!token && !!userData?.data,
			}
		);

	// Initialize active account to the user's own account
	useEffect(() => {
		if (userData?.data && !activeAccount) {
			setActiveAccount({
				type: "user",
				id: userData.data.id,
				isOwnerAccount: false,
			});
		}
	}, [userData?.data, activeAccount]);

	// Function to switch between accounts
	const switchToAccount = (type: "user" | "team", id: string) => {
		console.log(`Switching to account: ${type} ${id}`);

		// If it's a personal account, just switch directly
		if (type === "user") {
			setActiveAccount({ type, id, isOwnerAccount: false });
			localStorage.setItem(
				"activeAccount",
				JSON.stringify({ type, id, isOwnerAccount: false })
			);

			// Clear the team cookie
			try {
				setCookie("activeTeamId", "", {
					path: "/",
					sameSite: "lax",
					secure: window.location.protocol === "https:",
					maxAge: 0, // Expire immediately
				});
			} catch (error) {
				console.error("Error clearing team cookie:", error);
			}

			// Invalidate and reset the query cache
			queryClient.clear();
			window.location.reload();
			return;
		}

		// If switching to a team, check if the user is the owner
		const team = teamsData?.data?.find((t) => t.id === id);
		const membership = teamMembershipsData?.data?.find((m) => m.teamId === id);
		const isOwner =
			team?.ownerId === userData?.data?.id ||
			(membership && (membership as any).isOwner);

		setActiveAccount({
			type,
			id,
			isOwnerAccount: isOwner,
		} as any);

		// Store the active account in localStorage for persistence
		localStorage.setItem(
			"activeAccount",
			JSON.stringify({
				type,
				id,
				isOwnerAccount: isOwner,
			})
		);

		// For any team account (whether owned or not), set the activeTeamId cookie
		console.log(`Setting activeTeamId cookie to: ${id}`);
		try {
			setCookie("activeTeamId", id, {
				path: "/",
				sameSite: "lax",
				secure: window.location.protocol === "https:",
				maxAge: 30 * 24 * 60 * 60, // 30 days
			});
		} catch (error) {
			console.error("Error setting team cookie:", error);
		}

		console.log(
			"Invalidating cache and reloading application after account switch"
		);

		// Invalidate and reset the entire query cache
		queryClient.clear();

		// Reload the application to ensure all components get fresh data
		window.location.reload();
	};

	useEffect(() => {
		const savedAccount = localStorage.getItem("activeAccount");
		if (savedAccount) {
			try {
				const parsedAccount = JSON.parse(savedAccount);

				// Set the team cookie if needed
				if (parsedAccount.type === "team") {
					try {
						setCookie("activeTeamId", parsedAccount.id, {
							path: "/",
							sameSite: "lax",
							secure: window.location.protocol === "https:",
							maxAge: 30 * 24 * 60 * 60, // 30 days
						});
					} catch (error) {
						console.error(
							"Error setting team cookie from localStorage:",
							error
						);
					}
				}

				// Set the active account state
				setActiveAccount(parsedAccount);
			} catch (e) {
				console.error("Failed to parse saved account", e);
			}
		}
	}, [userData?.data, teamsData?.data, teamMembershipsData?.data]);

	return (
		<UserContext.Provider
			value={{
				user: userData?.data || null,
				isLoading: fetchingUser || fetchingTeams || fetchingTeamMemberships,
				teams: teamsData?.data || [],
				teamMemberships: teamMembershipsData?.data || [],
				activeAccount,
				switchToAccount,
			}}
		>
			{children}
		</UserContext.Provider>
	);
}

export function useUser() {
	const context = useContext(UserContext);
	if (context === undefined) {
		throw new Error("useUser must be used within a UserProvider");
	}
	return context;
}
