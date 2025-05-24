"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Palette,
	RotateCcw,
	Copy,
	Check,
	Paintbrush,
	Wand2,
} from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

type ColorToken = {
	name: string;
	cssVar: string;
	defaultHsl: string;
	currentHsl: string;
	description?: string;
};

type ColorCategory = {
	category: string;
	description: string;
	colors: ColorToken[];
};

type ColorPalette = {
	name: string;
	description: string;
	colors: Record<string, string>;
};

const defaultColorTokens: ColorCategory[] = [
	{
		category: "Primary Colors",
		description: "Brand colors used for primary actions and emphasis",
		colors: [
			{
				name: "Primary",
				cssVar: "--primary",
				defaultHsl: "210 100% 56%",
				currentHsl: "210 100% 56%",
				description: "Main brand color for buttons and links",
			},
			{
				name: "Primary Foreground",
				cssVar: "--primary-foreground",
				defaultHsl: "0 0% 100%",
				currentHsl: "0 0% 100%",
				description: "Text color on primary backgrounds",
			},
		],
	},
	{
		category: "Secondary Colors",
		description: "Secondary brand colors for supporting elements",
		colors: [
			{
				name: "Secondary",
				cssVar: "--secondary",
				defaultHsl: "210 70% 95%",
				currentHsl: "210 70% 95%",
				description: "Secondary background color",
			},
			{
				name: "Secondary Foreground",
				cssVar: "--secondary-foreground",
				defaultHsl: "210 50% 20%",
				currentHsl: "210 50% 20%",
				description: "Text color on secondary backgrounds",
			},
		],
	},
	{
		category: "Background Colors",
		description: "Base colors for backgrounds and surfaces",
		colors: [
			{
				name: "Background",
				cssVar: "--background",
				defaultHsl: "210 100% 99%",
				currentHsl: "210 100% 99%",
				description: "Page background color",
			},
			{
				name: "Foreground",
				cssVar: "--foreground",
				defaultHsl: "210 50% 15%",
				currentHsl: "210 50% 15%",
				description: "Primary text color",
			},
			{
				name: "Card",
				cssVar: "--card",
				defaultHsl: "210 30% 100%",
				currentHsl: "210 30% 100%",
				description: "Card background color",
			},
			{
				name: "Card Foreground",
				cssVar: "--card-foreground",
				defaultHsl: "210 50% 15%",
				currentHsl: "210 50% 15%",
				description: "Text color on cards",
			},
		],
	},
	{
		category: "State Colors",
		description: "Colors for different UI states and feedback",
		colors: [
			{
				name: "Muted",
				cssVar: "--muted",
				defaultHsl: "210 20% 92%",
				currentHsl: "210 20% 92%",
				description: "Subtle background color",
			},
			{
				name: "Muted Foreground",
				cssVar: "--muted-foreground",
				defaultHsl: "210 30% 40%",
				currentHsl: "210 30% 40%",
				description: "Subtle text color",
			},
			{
				name: "Accent",
				cssVar: "--accent",
				defaultHsl: "210 60% 90%",
				currentHsl: "210 60% 90%",
				description: "Accent color for highlights",
			},
			{
				name: "Accent Foreground",
				cssVar: "--accent-foreground",
				defaultHsl: "210 50% 20%",
				currentHsl: "210 50% 20%",
				description: "Text color on accent backgrounds",
			},
		],
	},
	{
		category: "Utility Colors",
		description: "Colors for borders, inputs, and special states",
		colors: [
			{
				name: "Border",
				cssVar: "--border",
				defaultHsl: "210 30% 90%",
				currentHsl: "210 30% 90%",
				description: "Border color for components",
			},
			{
				name: "Input",
				cssVar: "--input",
				defaultHsl: "210 30% 90%",
				currentHsl: "210 30% 90%",
				description: "Input field border color",
			},
			{
				name: "Ring",
				cssVar: "--ring",
				defaultHsl: "210 100% 56%",
				currentHsl: "210 100% 56%",
				description: "Focus ring color",
			},
			{
				name: "Destructive",
				cssVar: "--destructive",
				defaultHsl: "0 100% 50%",
				currentHsl: "0 100% 50%",
				description: "Error and destructive action color",
			},
			{
				name: "Destructive Foreground",
				cssVar: "--destructive-foreground",
				defaultHsl: "210 20% 95%",
				currentHsl: "210 20% 95%",
				description: "Text color on destructive backgrounds",
			},
		],
	},
];

const predefinedPalettes: ColorPalette[] = [
	{
		name: "Ocean Blue (Default)",
		description: "Clean, professional blue theme",
		colors: {
			"--primary": "210 100% 56%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "210 70% 95%",
			"--secondary-foreground": "210 50% 20%",
			"--accent": "210 60% 90%",
			"--accent-foreground": "210 50% 20%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "210 20% 95%",
		},
	},
	{
		name: "Forest Green",
		description: "Natural, calming green theme",
		colors: {
			"--primary": "142 76% 36%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "142 30% 95%",
			"--secondary-foreground": "142 50% 20%",
			"--accent": "142 50% 85%",
			"--accent-foreground": "142 50% 20%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "142 20% 95%",
		},
	},
	{
		name: "Sunset Orange",
		description: "Warm, energetic orange theme",
		colors: {
			"--primary": "25 95% 53%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "25 70% 95%",
			"--secondary-foreground": "25 50% 20%",
			"--accent": "25 60% 90%",
			"--accent-foreground": "25 50% 20%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "25 20% 95%",
		},
	},
	{
		name: "Royal Purple",
		description: "Elegant, sophisticated purple theme",
		colors: {
			"--primary": "271 91% 65%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "271 30% 95%",
			"--secondary-foreground": "271 50% 20%",
			"--accent": "271 50% 90%",
			"--accent-foreground": "271 50% 20%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "271 20% 95%",
		},
	},
	{
		name: "Crimson Red",
		description: "Bold, attention-grabbing red theme",
		colors: {
			"--primary": "348 83% 47%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "348 30% 95%",
			"--secondary-foreground": "348 50% 20%",
			"--accent": "348 50% 90%",
			"--accent-foreground": "348 50% 20%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "348 20% 95%",
		},
	},
	{
		name: "Midnight Dark",
		description: "Professional dark theme",
		colors: {
			"--primary": "210 100% 56%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "217 32% 17%",
			"--secondary-foreground": "0 0% 100%",
			"--background": "224 71% 4%",
			"--foreground": "213 31% 91%",
			"--card": "224 71% 4%",
			"--card-foreground": "213 31% 91%",
			"--muted": "223 47% 11%",
			"--muted-foreground": "215 20% 65%",
			"--accent": "216 34% 17%",
			"--accent-foreground": "210 40% 98%",
			"--border": "216 34% 17%",
			"--input": "216 34% 17%",
		},
	},
	{
		name: "Teal Ocean",
		description: "Fresh, modern teal with ocean vibes",
		colors: {
			"--primary": "180 100% 42%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "180 30% 95%",
			"--secondary-foreground": "180 50% 20%",
			"--accent": "180 60% 85%",
			"--accent-foreground": "180 60% 20%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "180 20% 95%",
		},
	},
	{
		name: "Lavender Dreams",
		description: "Soft, dreamy lavender with gentle tones",
		colors: {
			"--primary": "260 60% 65%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "260 25% 95%",
			"--secondary-foreground": "260 40% 25%",
			"--accent": "260 40% 88%",
			"--accent-foreground": "260 50% 25%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "260 20% 95%",
		},
	},
	{
		name: "Golden Sand",
		description: "Warm golden tones inspired by desert landscapes",
		colors: {
			"--primary": "45 90% 58%",
			"--primary-foreground": "45 30% 15%",
			"--secondary": "45 40% 92%",
			"--secondary-foreground": "45 60% 20%",
			"--accent": "45 50% 85%",
			"--accent-foreground": "45 60% 25%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "45 20% 95%",
		},
	},
	{
		name: "Rose Quartz",
		description: "Elegant pink tones with sophisticated warmth",
		colors: {
			"--primary": "340 75% 55%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "340 25% 95%",
			"--secondary-foreground": "340 50% 25%",
			"--accent": "340 35% 88%",
			"--accent-foreground": "340 60% 25%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "340 20% 95%",
		},
	},
	{
		name: "Sage Wisdom",
		description: "Calming sage green with earthy undertones",
		colors: {
			"--primary": "120 25% 45%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "120 15% 94%",
			"--secondary-foreground": "120 30% 25%",
			"--accent": "120 20% 87%",
			"--accent-foreground": "120 35% 25%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "120 15% 95%",
		},
	},
	{
		name: "Electric Violet",
		description: "Vibrant electric purple with modern energy",
		colors: {
			"--primary": "280 100% 60%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "280 30% 95%",
			"--secondary-foreground": "280 50% 20%",
			"--accent": "280 50% 90%",
			"--accent-foreground": "280 60% 20%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "280 20% 95%",
		},
	},
	{
		name: "Coral Reef",
		description: "Vibrant coral with tropical warmth",
		colors: {
			"--primary": "15 85% 60%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "15 30% 95%",
			"--secondary-foreground": "15 50% 20%",
			"--accent": "15 45% 88%",
			"--accent-foreground": "15 60% 25%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "15 20% 95%",
		},
	},
	{
		name: "Arctic Blue",
		description: "Cool, crisp blue inspired by arctic landscapes",
		colors: {
			"--primary": "200 85% 48%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "200 25% 96%",
			"--secondary-foreground": "200 45% 22%",
			"--accent": "200 35% 90%",
			"--accent-foreground": "200 50% 25%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "200 20% 95%",
		},
	},
	{
		name: "Emerald City",
		description: "Rich emerald green with luxurious depth",
		colors: {
			"--primary": "160 100% 35%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "160 25% 95%",
			"--secondary-foreground": "160 50% 20%",
			"--accent": "160 40% 87%",
			"--accent-foreground": "160 60% 20%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "160 20% 95%",
		},
	},
	{
		name: "Sunset Glow",
		description: "Warm sunset colors with peachy pink tones",
		colors: {
			"--primary": "20 90% 65%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "20 35% 94%",
			"--secondary-foreground": "20 50% 22%",
			"--accent": "20 45% 88%",
			"--accent-foreground": "20 60% 25%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "20 20% 95%",
		},
	},
	{
		name: "Cosmic Purple",
		description: "Deep cosmic purple with mystical allure",
		colors: {
			"--primary": "250 80% 50%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "250 25% 95%",
			"--secondary-foreground": "250 50% 20%",
			"--accent": "250 40% 88%",
			"--accent-foreground": "250 60% 22%",
			"--destructive": "0 100% 50%",
			"--destructive-foreground": "250 20% 95%",
		},
	},
	{
		name: "Charcoal Elegance",
		description: "Sophisticated dark theme with warm charcoal tones",
		colors: {
			"--primary": "210 80% 55%",
			"--primary-foreground": "0 0% 100%",
			"--secondary": "210 15% 18%",
			"--secondary-foreground": "210 15% 85%",
			"--background": "210 20% 8%",
			"--foreground": "210 15% 90%",
			"--card": "210 20% 12%",
			"--card-foreground": "210 15% 88%",
			"--muted": "210 15% 15%",
			"--muted-foreground": "210 10% 65%",
			"--accent": "210 20% 20%",
			"--accent-foreground": "210 15% 90%",
			"--border": "210 20% 22%",
			"--input": "210 20% 22%",
		},
	},
];

function hslToHex(hsl: string): string {
	const [h, s, l] = hsl.split(" ").map((val, idx) => {
		if (idx === 0) return parseInt(val);
		return parseInt(val.replace("%", ""));
	});

	const hNorm = h / 360;
	const sNorm = s / 100;
	const lNorm = l / 100;

	const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
	const x = c * (1 - Math.abs(((hNorm * 6) % 2) - 1));
	const m = lNorm - c / 2;

	let r = 0,
		g = 0,
		b = 0;

	if (0 <= hNorm * 6 && hNorm * 6 < 1) {
		r = c;
		g = x;
		b = 0;
	} else if (1 <= hNorm * 6 && hNorm * 6 < 2) {
		r = x;
		g = c;
		b = 0;
	} else if (2 <= hNorm * 6 && hNorm * 6 < 3) {
		r = 0;
		g = c;
		b = x;
	} else if (3 <= hNorm * 6 && hNorm * 6 < 4) {
		r = 0;
		g = x;
		b = c;
	} else if (4 <= hNorm * 6 && hNorm * 6 < 5) {
		r = x;
		g = 0;
		b = c;
	} else if (5 <= hNorm * 6 && hNorm * 6 < 6) {
		r = c;
		g = 0;
		b = x;
	}

	r = Math.round((r + m) * 255);
	g = Math.round((g + m) * 255);
	b = Math.round((b + m) * 255);

	const toHex = (val: number) => {
		const hex = val.toString(16);
		return hex.length === 1 ? "0" + hex : hex;
	};

	return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToHsl(hex: string): string {
	const r = parseInt(hex.slice(1, 3), 16) / 255;
	const g = parseInt(hex.slice(3, 5), 16) / 255;
	const b = parseInt(hex.slice(5, 7), 16) / 255;

	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const diff = max - min;
	const sum = max + min;

	let h = 0;
	let s = 0;
	const l = sum / 2;

	if (diff === 0) {
		h = s = 0;
	} else {
		s = l > 0.5 ? diff / (2 - sum) : diff / sum;

		switch (max) {
			case r:
				h = (g - b) / diff + (g < b ? 6 : 0);
				break;
			case g:
				h = (b - r) / diff + 2;
				break;
			case b:
				h = (r - g) / diff + 4;
				break;
		}
		h /= 6;
	}

	return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(
		l * 100
	)}%`;
}

export default function ColorPalette() {
	const { preferences, loading, updateColorToken, applyPalette, resetTheme } =
		useTheme();
	const [colorTokens, setColorTokens] =
		useState<ColorCategory[]>(defaultColorTokens);
	const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

	// Ref to store timeout for debouncing
	const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

	useEffect(() => {
		if (preferences?.themePreferences?.colorTokens) {
			const updatedTokens = colorTokens.map((category) => ({
				...category,
				colors: category.colors.map((color) => ({
					...color,
					currentHsl:
						preferences.themePreferences.colorTokens[color.cssVar] ||
						color.defaultHsl,
				})),
			}));
			setColorTokens(updatedTokens);
		}
	}, [preferences]);

	// Debounced API call function
	const debouncedUpdateColorToken = useCallback(
		(cssVar: string, hslValue: string) => {
			// Clear existing timeout
			if (debounceTimeoutRef.current) {
				clearTimeout(debounceTimeoutRef.current);
			}

			// Set new timeout
			debounceTimeoutRef.current = setTimeout(() => {
				updateColorToken(cssVar, hslValue);
			}, 500); // 500ms delay
		},
		[updateColorToken]
	);

	// Cleanup timeout on unmount
	useEffect(() => {
		return () => {
			if (debounceTimeoutRef.current) {
				clearTimeout(debounceTimeoutRef.current);
			}
		};
	}, []);

	const handleColorChange = (
		categoryIndex: number,
		colorIndex: number,
		newHsl: string
	) => {
		// Update UI immediately for responsive feedback
		const newTokens = [...colorTokens];
		newTokens[categoryIndex].colors[colorIndex].currentHsl = newHsl;
		setColorTokens(newTokens);

		// Debounce the API call
		const cssVar = newTokens[categoryIndex].colors[colorIndex].cssVar;
		debouncedUpdateColorToken(cssVar, newHsl);
	};

	const handlePaletteApply = async (palette: ColorPalette) => {
		await applyPalette(palette);
	};

	const handleReset = async () => {
		await resetTheme();
		const resetTokens = colorTokens.map((category) => ({
			...category,
			colors: category.colors.map((color) => ({
				...color,
				currentHsl: color.defaultHsl,
			})),
		}));
		setColorTokens(resetTokens);
	};

	const copyToClipboard = async (text: string, key: string) => {
		try {
			await navigator.clipboard.writeText(text);
			setCopiedStates((prev) => ({ ...prev, [key]: true }));
			setTimeout(() => {
				setCopiedStates((prev) => ({ ...prev, [key]: false }));
			}, 2000);
		} catch (err) {
			console.error("Failed to copy:", err);
		}
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-muted-foreground">
					Loading theme preferences...
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<Tabs defaultValue="editor" className="w-full">
				<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
					<TabsList className="grid w-full sm:w-auto grid-cols-2">
						<TabsTrigger value="editor" className="flex items-center gap-2">
							<Paintbrush className="h-4 w-4" />
							Color Editor
						</TabsTrigger>
						<TabsTrigger value="palettes" className="flex items-center gap-2">
							<Wand2 className="h-4 w-4" />
							Preset Palettes
						</TabsTrigger>
					</TabsList>
					<Button
						variant="outline"
						onClick={handleReset}
						className="flex items-center gap-2"
					>
						<RotateCcw className="h-4 w-4" />
						Reset to Defaults
					</Button>
				</div>

				<TabsContent value="editor" className="space-y-6">
					{colorTokens.map((category, categoryIndex) => (
						<Card key={category.category}>
							<CardHeader>
								<CardTitle className="text-lg flex items-center gap-2">
									<Palette className="h-5 w-5" />
									{category.category}
								</CardTitle>
								<CardDescription>{category.description}</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
									{category.colors.map((color, colorIndex) => (
										<div key={color.name} className="space-y-3">
											<div className="flex items-center justify-between">
												<div>
													<h4 className="font-medium text-sm">{color.name}</h4>
													{color.description && (
														<p className="text-xs text-muted-foreground">
															{color.description}
														</p>
													)}
												</div>
											</div>

											<div
												className="w-full h-20 rounded-lg border border-border shadow-sm relative overflow-hidden"
												style={{ backgroundColor: `hsl(${color.currentHsl})` }}
											>
												<div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/10" />
											</div>

											<div className="space-y-2">
												<div className="grid grid-cols-2 gap-2">
													<div>
														<Label
															htmlFor={`hex-${categoryIndex}-${colorIndex}`}
															className="text-xs"
														>
															Hex Color
														</Label>
														<Input
															id={`hex-${categoryIndex}-${colorIndex}`}
															type="color"
															value={hslToHex(color.currentHsl)}
															onChange={(e) => {
																const hsl = hexToHsl(e.target.value);
																handleColorChange(
																	categoryIndex,
																	colorIndex,
																	hsl
																);
															}}
															className="h-10 p-1 cursor-pointer"
														/>
													</div>
													<div>
														<Label
															htmlFor={`hsl-${categoryIndex}-${colorIndex}`}
															className="text-xs"
														>
															HSL Values
														</Label>
														<Input
															id={`hsl-${categoryIndex}-${colorIndex}`}
															value={color.currentHsl}
															onChange={(e) => {
																handleColorChange(
																	categoryIndex,
																	colorIndex,
																	e.target.value
																);
															}}
															className="h-10 font-mono text-xs"
															placeholder="h s% l%"
														/>
													</div>
												</div>

												<div className="flex flex-wrap gap-2">
													<Button
														variant="outline"
														size="sm"
														onClick={() =>
															copyToClipboard(
																color.cssVar,
																`cssvar-${categoryIndex}-${colorIndex}`
															)
														}
														className="flex items-center gap-1 h-8 text-xs"
													>
														{copiedStates[
															`cssvar-${categoryIndex}-${colorIndex}`
														] ? (
															<Check className="h-3 w-3" />
														) : (
															<Copy className="h-3 w-3" />
														)}
														{color.cssVar}
													</Button>
													<Button
														variant="outline"
														size="sm"
														onClick={() =>
															copyToClipboard(
																hslToHex(color.currentHsl),
																`hex-${categoryIndex}-${colorIndex}`
															)
														}
														className="flex items-center gap-1 h-8 text-xs"
													>
														{copiedStates[
															`hex-${categoryIndex}-${colorIndex}`
														] ? (
															<Check className="h-3 w-3" />
														) : (
															<Copy className="h-3 w-3" />
														)}
														{hslToHex(color.currentHsl)}
													</Button>
													<Button
														variant="outline"
														size="sm"
														onClick={() =>
															copyToClipboard(
																`hsl(${color.currentHsl})`,
																`hsl-${categoryIndex}-${colorIndex}`
															)
														}
														className="flex items-center gap-1 h-8 text-xs"
													>
														{copiedStates[
															`hsl-${categoryIndex}-${colorIndex}`
														] ? (
															<Check className="h-3 w-3" />
														) : (
															<Copy className="h-3 w-3" />
														)}
														hsl({color.currentHsl})
													</Button>
												</div>
											</div>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					))}
				</TabsContent>

				<TabsContent value="palettes" className="space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="text-lg flex items-center gap-2">
								<Wand2 className="h-5 w-5" />
								Preset Color Palettes
							</CardTitle>
							<CardDescription>
								Choose from carefully crafted color palettes to quickly change
								your theme
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
								{predefinedPalettes.map((palette) => (
									<div key={palette.name} className="space-y-3">
										<div className="relative">
											<div className="flex rounded-lg overflow-hidden border border-border h-20">
												{Object.entries(palette.colors).map(
													([cssVar, hsl], index) => (
														<div
															key={cssVar}
															className="flex-1"
															style={{ backgroundColor: `hsl(${hsl})` }}
														/>
													)
												)}
												<div className="flex-1 bg-muted" />
												<div className="flex-1 bg-card" />
											</div>
										</div>
										<div className="space-y-1">
											<h4 className="font-medium text-sm">{palette.name}</h4>
											<p className="text-xs text-muted-foreground">
												{palette.description}
											</p>
										</div>
										<Button
											variant="outline"
											size="sm"
											onClick={() => handlePaletteApply(palette)}
											className="w-full"
										>
											Apply Palette
										</Button>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}
