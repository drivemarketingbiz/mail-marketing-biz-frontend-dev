"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PageHeader from "@/components/pageheader";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Palette, Type, Layout, Square, Star, Navigation } from "lucide-react";
import ColorPalette from "./_components/colorPalette";
import TypographyShowcase from "./_components/typographyShowcase";
import ComponentsShowcase from "./_components/componentsShowcase";
import IconsShowcase from "./_components/iconsShowcase";
import SpacingShowcase from "./_components/spacingShowcase";
import NavigationShowcase from "./_components/navigationShowcase";

type StyleGuideTab = {
	id: string;
	label: string;
	icon: React.ReactNode;
	description: string;
};

function StyleGuideContent() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const tabParam = searchParams.get("tab");
	const [activeTab, setActiveTab] = useState<string>(tabParam || "colors");

	const handleTabChange = (tabId: string) => {
		setActiveTab(tabId);
		router.push(`/style-guide?tab=${tabId}`, { scroll: false });
	};

	useEffect(() => {
		if (tabParam && tabParam !== activeTab) {
			setActiveTab(tabParam);
		}
	}, [tabParam]);

	const tabs: StyleGuideTab[] = [
		{
			id: "colors",
			label: "Colors",
			icon: <Palette className="h-4 w-4" />,
			description: "Color palette and design tokens",
		},
		{
			id: "typography",
			label: "Typography",
			icon: <Type className="h-4 w-4" />,
			description: "Text styles, fonts, and formatting",
		},
		{
			id: "spacing",
			label: "Spacing",
			icon: <Square className="h-4 w-4" />,
			description: "Spacing scale and layout patterns",
		},
		{
			id: "components",
			label: "Components",
			icon: <Star className="h-4 w-4" />,
			description: "UI components and interactive elements",
		},
		{
			id: "icons",
			label: "Icons",
			icon: <Star className="h-4 w-4" />,
			description: "Icon library and usage guidelines",
		},
		{
			id: "navigation",
			label: "Navigation",
			icon: <Navigation className="h-4 w-4" />,
			description: "Navigation patterns and structures",
		},
	];

	return (
		<div className="w-full space-y-6">
			<div className="overflow-x-auto pb-2">
				<div className="flex gap-2 min-w-max">
					{tabs.map((tab) => (
						<Button
							key={tab.id}
							variant={activeTab === tab.id ? "default" : "outline"}
							onClick={() => handleTabChange(tab.id)}
							className={cn(
								"flex items-center gap-2 px-4 py-2 h-10 transition-all",
								activeTab === tab.id ? "shadow-sm" : "hover:bg-muted/60"
							)}
						>
							<span
								className={cn(
									"p-1 rounded-full",
									activeTab === tab.id ? "bg-primary-foreground/20" : ""
								)}
							>
								{tab.icon}
							</span>
							<span>{tab.label}</span>
						</Button>
					))}
				</div>
			</div>

			<div className="flex flex-col gap-2">
				<h2 className="text-xl font-semibold">
					{tabs.find((t) => t.id === activeTab)?.label}
				</h2>
				<p className="text-muted-foreground text-sm">
					{tabs.find((t) => t.id === activeTab)?.description}
				</p>
			</div>

			<Separator />
			{activeTab === "colors" && <ColorPalette />}
			{activeTab === "typography" && <TypographyShowcase />}
			{activeTab === "spacing" && <SpacingShowcase />}
			{activeTab === "components" && <ComponentsShowcase />}
			{activeTab === "icons" && <IconsShowcase />}
			{activeTab === "navigation" && <NavigationShowcase />}
		</div>
	);
}

export default function StyleGuidePage() {
	return (
		<div className="flex-grow h-full overflow-y-auto w-full">
			<div className="w-full max-w-5xl flex flex-col gap-6">
				<PageHeader
					title="Style Guide"
					description="Design system documentation and component showcase"
				/>
				<Separator />
				<Suspense fallback={<div>Loading...</div>}>
					<StyleGuideContent />
				</Suspense>
			</div>
		</div>
	);
}
