"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "@/lib/getCurrentUser";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Team, TeamMember } from "@/interfaces/team";
import { setCookie } from "cookies-next";
import { useAuth } from "@/hooks/useAuth";

interface UserContextType {
	user: User | null;
	isLoading: boolean;
	teams: Team[];
	teamMemberships: TeamMember[];
	activeAccount: {
		type: "user" | "team";
		id: string;
	} | null;
	switchToAccount: (type: "user" | "team", id: string) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
	const { token } = useAuth();
	const [activeAccount, setActiveAccount] = useState<{
		type: "user" | "team";
		id: string;
	} | null>(null);

	// Fetch current user
	const {
		data: userData,
		isFetching: fetchingUser,
		refetch: refetchUser,
	} = useApiQuery<Response<User>>(["user"], "/users/me", {
		enabled: !!token,
	});

	// Fetch user's teams
	const {
		data: teamsData,
		isFetching: fetchingTeams,
		refetch: refetchTeams,
	} = useApiQuery<Response<Team[]>>(["teams"], "/teams", {
		enabled: !!token && !!userData?.data,
	});

	// Fetch user's team memberships
	const {
		data: teamMembershipsData,
		isFetching: fetchingTeamMemberships,
		refetch: refetchTeamMemberships,
	} = useApiQuery<Response<TeamMember[]>>(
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
			});
		}
	}, [userData?.data, activeAccount]);

	// Function to switch between accounts
	const switchToAccount = (type: "user" | "team", id: string) => {
		console.log(`Switching to account: ${type} ${id}`);
		setActiveAccount({ type, id });

		// Store the active account in localStorage for persistence
		localStorage.setItem("activeAccount", JSON.stringify({ type, id }));

		// If we're switching to a team account, we need to set the team context
		if (type === "team") {
			console.log(`Setting activeTeamId cookie to: ${id}`);
			// Set a cookie to indicate the active team for the backend
			try {
				setCookie("activeTeamId", id, {
					path: "/",
					sameSite: "lax", // Use lax for same-site
					secure: window.location.protocol === "https:",
					maxAge: 30 * 24 * 60 * 60, // 30 days
				});
			} catch (error) {
				console.error("Error setting team cookie:", error);
			}
		} else {
			console.log(`Clearing activeTeamId cookie`);
			// Remove the team cookie when switching back to user account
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
		}

		console.log("Refreshing data after account switch");
		setTimeout(() => {
			refetchUser();
			refetchTeams();
			refetchTeamMemberships();
		}, 100);
	};

	useEffect(() => {
		const savedAccount = localStorage.getItem("activeAccount");
		if (savedAccount) {
			try {
				const parsedAccount = JSON.parse(savedAccount);
				setActiveAccount(parsedAccount);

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
			} catch (e) {
				console.error("Failed to parse saved account", e);
			}
		}
	}, []);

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
