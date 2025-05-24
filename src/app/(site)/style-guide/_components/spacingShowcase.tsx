"use client";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const spacingScale = [
	{ name: "0", value: "0", pixels: "0px" },
	{ name: "0.5", value: "0.125rem", pixels: "2px" },
	{ name: "1", value: "0.25rem", pixels: "4px" },
	{ name: "1.5", value: "0.375rem", pixels: "6px" },
	{ name: "2", value: "0.5rem", pixels: "8px" },
	{ name: "2.5", value: "0.625rem", pixels: "10px" },
	{ name: "3", value: "0.75rem", pixels: "12px" },
	{ name: "3.5", value: "0.875rem", pixels: "14px" },
	{ name: "4", value: "1rem", pixels: "16px" },
	{ name: "5", value: "1.25rem", pixels: "20px" },
	{ name: "6", value: "1.5rem", pixels: "24px" },
	{ name: "7", value: "1.75rem", pixels: "28px" },
	{ name: "8", value: "2rem", pixels: "32px" },
	{ name: "10", value: "2.5rem", pixels: "40px" },
	{ name: "12", value: "3rem", pixels: "48px" },
	{ name: "16", value: "4rem", pixels: "64px" },
	{ name: "20", value: "5rem", pixels: "80px" },
	{ name: "24", value: "6rem", pixels: "96px" },
];

const borderRadiusScale = [
	{ name: "none", value: "0", pixels: "0px" },
	{ name: "sm", value: "calc(var(--radius) - 4px)", pixels: "4px" },
	{ name: "default", value: "calc(var(--radius) - 2px)", pixels: "6px" },
	{ name: "md", value: "var(--radius)", pixels: "8px" },
	{ name: "lg", value: "calc(var(--radius) + 2px)", pixels: "10px" },
	{ name: "xl", value: "calc(var(--radius) + 4px)", pixels: "12px" },
	{ name: "2xl", value: "calc(var(--radius) + 12px)", pixels: "20px" },
	{ name: "3xl", value: "calc(var(--radius) + 24px)", pixels: "32px" },
	{ name: "full", value: "9999px", pixels: "9999px" },
];

export default function SpacingShowcase() {
	return (
		<div className="space-y-6">
			{/* Spacing Scale */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Spacing Scale</CardTitle>
					<CardDescription>
						Standardized spacing values for padding, margin, and gaps
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{spacingScale.map((spacing) => (
							<div
								key={spacing.name}
								className="flex items-center justify-between py-2"
							>
								<div className="flex items-center gap-4">
									<div
										className="bg-primary"
										style={{
											width: spacing.pixels,
											height: "16px",
											minWidth: "1px",
										}}
									></div>
									<div className="flex items-center gap-2">
										<Badge variant="outline">{spacing.name}</Badge>
										<code className="text-sm text-muted-foreground">
											{spacing.value}
										</code>
									</div>
								</div>
								<span className="text-sm text-muted-foreground">
									{spacing.pixels}
								</span>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Border Radius */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Border Radius Scale</CardTitle>
					<CardDescription>
						Standardized border radius values for consistent rounded corners
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{borderRadiusScale.map((radius) => (
							<div key={radius.name} className="space-y-2">
								<div
									className="w-full h-16 bg-primary/20 border-2 border-primary"
									style={{ borderRadius: radius.value }}
								></div>
								<div className="text-center space-y-1">
									<Badge variant="outline">{radius.name}</Badge>
									<p className="text-xs text-muted-foreground">
										{radius.pixels}
									</p>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Layout Patterns */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Common Layout Patterns</CardTitle>
					<CardDescription>
						Frequently used spacing and layout combinations
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-8">
						{/* Card Pattern */}
						<div>
							<h4 className="font-medium mb-3">Card Layout</h4>
							<div className="border rounded-lg p-6 bg-card">
								<h5 className="text-lg font-semibold mb-2">Card Title</h5>
								<p className="text-muted-foreground mb-4">
									Card description with proper spacing
								</p>
								<div className="space-y-3">
									<div className="text-sm">Content with space-y-3</div>
									<div className="text-sm">Another content item</div>
									<div className="text-sm">Third content item</div>
								</div>
							</div>
							<code className="text-xs text-muted-foreground mt-2 block">
								p-6 (padding), mb-2, mb-4 (margins), space-y-3 (gap between
								items)
							</code>
						</div>

						{/* Form Pattern */}
						<div>
							<h4 className="font-medium mb-3">Form Layout</h4>
							<div className="space-y-4 max-w-md">
								<div className="space-y-2">
									<label className="text-sm font-medium">Label</label>
									<div className="h-10 border rounded-md bg-muted/50"></div>
								</div>
								<div className="space-y-2">
									<label className="text-sm font-medium">Another Field</label>
									<div className="h-10 border rounded-md bg-muted/50"></div>
								</div>
								<div className="pt-2">
									<div className="h-10 bg-primary rounded-md"></div>
								</div>
							</div>
							<code className="text-xs text-muted-foreground mt-2 block">
								space-y-4 (form fields), space-y-2 (label-input), pt-2 (button
								spacing)
							</code>
						</div>

						{/* Grid Pattern */}
						<div>
							<h4 className="font-medium mb-3">Grid Layout</h4>
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
								<div className="h-20 bg-muted rounded-md"></div>
								<div className="h-20 bg-muted rounded-md"></div>
								<div className="h-20 bg-muted rounded-md"></div>
								<div className="h-20 bg-muted rounded-md"></div>
								<div className="h-20 bg-muted rounded-md"></div>
								<div className="h-20 bg-muted rounded-md"></div>
							</div>
							<code className="text-xs text-muted-foreground mt-2 block">
								grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4
							</code>
						</div>

						{/* Flex Pattern */}
						<div>
							<h4 className="font-medium mb-3">Flex Layout</h4>
							<div className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-3">
									<div className="w-8 h-8 bg-primary rounded-full"></div>
									<div>
										<div className="h-4 bg-foreground rounded w-24 mb-1"></div>
										<div className="h-3 bg-muted-foreground rounded w-16"></div>
									</div>
								</div>
								<div className="h-8 bg-primary rounded px-4"></div>
							</div>
							<code className="text-xs text-muted-foreground mt-2 block">
								flex items-center justify-between gap-3
							</code>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Container Sizes */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Container Sizes</CardTitle>
					<CardDescription>
						Standard container and max-width patterns
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						<div>
							<h4 className="font-medium mb-2">max-w-xs</h4>
							<div className="max-w-xs h-8 bg-muted rounded-md"></div>
							<code className="text-xs text-muted-foreground">320px</code>
						</div>
						<div>
							<h4 className="font-medium mb-2">max-w-sm</h4>
							<div className="max-w-sm h-8 bg-muted rounded-md"></div>
							<code className="text-xs text-muted-foreground">384px</code>
						</div>
						<div>
							<h4 className="font-medium mb-2">max-w-md</h4>
							<div className="max-w-md h-8 bg-muted rounded-md"></div>
							<code className="text-xs text-muted-foreground">448px</code>
						</div>
						<div>
							<h4 className="font-medium mb-2">max-w-lg</h4>
							<div className="max-w-lg h-8 bg-muted rounded-md"></div>
							<code className="text-xs text-muted-foreground">512px</code>
						</div>
						<div>
							<h4 className="font-medium mb-2">max-w-2xl</h4>
							<div className="max-w-2xl h-8 bg-muted rounded-md"></div>
							<code className="text-xs text-muted-foreground">672px</code>
						</div>
						<div>
							<h4 className="font-medium mb-2">max-w-4xl</h4>
							<div className="max-w-4xl h-8 bg-muted rounded-md"></div>
							<code className="text-xs text-muted-foreground">896px</code>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
