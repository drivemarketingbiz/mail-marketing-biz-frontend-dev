"use client";

import { User } from "@/lib/getCurrentUser";
import React, { createContext, useContext, useState } from "react";

interface AuthContextType {
	user: User | null;
	setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{
	children: React.ReactNode;
	initialUser: User | null;
}> = ({ children, initialUser }) => {
	const [user, setUser] = useState<User | null>(initialUser);

	return (
		<AuthContext.Provider value={{ user, setUser }}>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
};
