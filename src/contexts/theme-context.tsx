"use client";

import {
	createContext,
	useContext,
	useLayoutEffect,
	useRef,
	ReactNode,
} from "react";
import { useToast } from "@/components/ui/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
	useUserPreferences,
	useUpdateThemePreferences,
	useResetThemePreferences,
	type ColorTokens,
	type UserPreferences,
} from "@/hooks/use-theme-preferences";

interface ThemeContextType {
	preferences: UserPreferences | null;
	loading: boolean;
	updateColorToken: (cssVar: string, hslValue: string) => Promise<void>;
	applyPalette: (palette: {
		name: string;
		colors: ColorTokens;
	}) => Promise<void>;
	resetTheme: () => Promise<void>;
	refreshPreferences: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
	children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
	const { toast } = useToast();
	const queryClient = useQueryClient();
	const appliedThemeRef = useRef<string>("");

	const {
		data: preferencesData,
		isLoading: loading,
		refetch,
	} = useUserPreferences();

	const { mutate: updateThemeMutation } = useUpdateThemePreferences();
	const { mutate: resetThemeMutation } = useResetThemePreferences();

	const preferences = preferencesData?.data || null;

	const applyColorsToCSS = (colorTokens: ColorTokens) => {
		// Check if SSR styles exist and remove them first
		const ssrStyleElement = document.getElementById("ssr-theme-styles");
		if (ssrStyleElement) {
			ssrStyleElement.remove();
		}

		let existingStyleElement = document.getElementById("user-theme-overrides");
		if (existingStyleElement) {
			existingStyleElement.remove();
		}

		const styleElement = document.createElement("style");
		styleElement.id = "user-theme-overrides";

		let cssRules = ":root {\n";
		Object.entries(colorTokens).forEach(([cssVar, hslValue]) => {
			cssRules += `  ${cssVar}: ${hslValue} !important;\n`;
		});
		cssRules += "}";

		styleElement.textContent = cssRules;
		document.head.appendChild(styleElement);
	};

	useLayoutEffect(() => {
		if (preferences?.themePreferences?.colorTokens) {
			const currentThemeHash = JSON.stringify(
				preferences.themePreferences.colorTokens
			);

			// Only apply if this is a different theme than what we've already applied
			if (appliedThemeRef.current !== currentThemeHash) {
				applyColorsToCSS(preferences.themePreferences.colorTokens);
				appliedThemeRef.current = currentThemeHash;
			}
		}
	}, [preferences]);

	const updateColorToken = async (cssVar: string, hslValue: string) => {
		if (!preferences) return;

		const updatedColorTokens = {
			...preferences.themePreferences.colorTokens,
			[cssVar]: hslValue,
		};

		applyColorsToCSS({ [cssVar]: hslValue });

		return new Promise<void>((resolve, reject) => {
			updateThemeMutation(
				{
					params: {},
					body: {
						colorTokens: updatedColorTokens,
					},
				},
				{
					onSuccess: (data) => {
						queryClient.setQueryData(["user-preferences"], data);
						resolve();
					},
					onError: (error) => {
						reject(error);
					},
				}
			);
		});
	};

	const applyPalette = async (palette: {
		name: string;
		colors: ColorTokens;
	}) => {
		applyColorsToCSS(palette.colors);

		return new Promise<void>((resolve, reject) => {
			updateThemeMutation(
				{
					params: {},
					body: {
						colorTokens: palette.colors,
						paletteName: palette.name,
					},
				},
				{
					onSuccess: (data) => {
						queryClient.setQueryData(["user-preferences"], data);
						toast({
							title: "Palette Applied",
							description: `${palette.name} theme has been applied successfully.`,
						});
						resolve();
					},
					onError: (error) => {
						reject(error);
					},
				}
			);
		});
	};

	const resetTheme = async () => {
		return new Promise<void>((resolve, reject) => {
			resetThemeMutation(
				{
					params: {},
					body: {},
				},
				{
					onSuccess: (data) => {
						queryClient.setQueryData(["user-preferences"], data);

						const existingStyleElement = document.getElementById(
							"user-theme-overrides"
						);
						if (existingStyleElement) {
							existingStyleElement.remove();
						}

						// Clear the applied theme reference
						appliedThemeRef.current = "";

						resolve();
					},
					onError: (error) => {
						reject(error);
					},
				}
			);
		});
	};

	const refreshPreferences = async () => {
		await refetch();
	};

	const contextValue: ThemeContextType = {
		preferences,
		loading,
		updateColorToken,
		applyPalette,
		resetTheme,
		refreshPreferences,
	};

	return (
		<ThemeContext.Provider value={contextValue}>
			{children}
		</ThemeContext.Provider>
	);
}

export function useTheme() {
	const context = useContext(ThemeContext);
	if (context === undefined) {
		throw new Error("useTheme must be used within a ThemeProvider");
	}
	return context;
}
