"use client";

import { useState, useEffect } from "react";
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
import { useToast } from "@/components/ui/use-toast";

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
			"--ring": "210 100% 56%",
		},
	},
	{
		name: "Forest Green",
		description: "Natural, earthy green theme",
		colors: {
			"--primary": "142 76% 36%",
			"--ring": "142 76% 36%",
		},
	},
	{
		name: "Sunset Orange",
		description: "Warm, energetic orange theme",
		colors: {
			"--primary": "20 90% 48%",
			"--ring": "20 90% 48%",
		},
	},
	{
		name: "Royal Purple",
		description: "Elegant, sophisticated purple theme",
		colors: {
			"--primary": "263 70% 50%",
			"--ring": "263 70% 50%",
		},
	},
	{
		name: "Ruby Red",
		description: "Bold, powerful red theme",
		colors: {
			"--primary": "346 77% 49%",
			"--ring": "346 77% 49%",
		},
	},
	{
		name: "Slate Gray",
		description: "Minimal, neutral gray theme",
		colors: {
			"--primary": "215 20% 65%",
			"--ring": "215 20% 65%",
		},
	},
];

function hslToHex(hsl: string): string {
	const [h, s, l] = hsl.split(" ").map((v) => parseFloat(v.replace("%", "")));
	const sNorm = s / 100;
	const lNorm = l / 100;

	const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
	const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
	const m = lNorm - c / 2;

	let r, g, b;

	if (0 <= h && h < 60) {
		r = c;
		g = x;
		b = 0;
	} else if (60 <= h && h < 120) {
		r = x;
		g = c;
		b = 0;
	} else if (120 <= h && h < 180) {
		r = 0;
		g = c;
		b = x;
	} else if (180 <= h && h < 240) {
		r = 0;
		g = x;
		b = c;
	} else if (240 <= h && h < 300) {
		r = x;
		g = 0;
		b = c;
	} else {
		r = c;
		g = 0;
		b = x;
	}

	const toHex = (val: number) => {
		const hex = Math.round((val + m) * 255).toString(16);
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
	const l = sum / 2;

	let h, s;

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
			default:
				h = 0;
		}
		h /= 6;
	}

	return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(
		l * 100
	)}%`;
}

export default function ColorPalette() {
	const [colorTokens, setColorTokens] =
		useState<ColorCategory[]>(defaultColorTokens);
	const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
	const { toast } = useToast();

	// Apply colors to CSS variables
	const applyColors = (colors: ColorCategory[]) => {
		const root = document.documentElement;
		colors.forEach((category) => {
			category.colors.forEach((color) => {
				root.style.setProperty(color.cssVar, color.currentHsl);
			});
		});
	};

	// Update color tokens and apply to CSS
	const updateColorTokens = (newTokens: ColorCategory[]) => {
		setColorTokens(newTokens);
		applyColors(newTokens);
	};

	// Handle individual color change
	const handleColorChange = (
		categoryIndex: number,
		colorIndex: number,
		newHsl: string
	) => {
		const newTokens = [...colorTokens];
		newTokens[categoryIndex].colors[colorIndex].currentHsl = newHsl;
		updateColorTokens(newTokens);
	};

	// Apply predefined palette
	const applyPalette = (palette: ColorPalette) => {
		const newTokens = colorTokens.map((category) => ({
			...category,
			colors: category.colors.map((color) => ({
				...color,
				currentHsl: palette.colors[color.cssVar] || color.currentHsl,
			})),
		}));
		updateColorTokens(newTokens);
		toast({
			title: "Palette Applied",
			description: `${palette.name} theme has been applied successfully.`,
		});
	};

	// Reset to defaults
	const resetToDefaults = () => {
		const newTokens = colorTokens.map((category) => ({
			...category,
			colors: category.colors.map((color) => ({
				...color,
				currentHsl: color.defaultHsl,
			})),
		}));
		updateColorTokens(newTokens);
		toast({
			title: "Colors Reset",
			description: "All colors have been reset to their default values.",
		});
	};

	// Copy to clipboard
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

	// Apply colors on mount
	useEffect(() => {
		applyColors(colorTokens);
	}, []);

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
						onClick={resetToDefaults}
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
											onClick={() => applyPalette(palette)}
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
