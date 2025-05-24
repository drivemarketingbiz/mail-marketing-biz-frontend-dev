"use client";

import { Suspense } from "react";
import PageHeader from "@/components/pageheader";
import { Separator } from "@/components/ui/separator";
import ColorPalette from "./_components/colorPalette";

export default function StyleGuidePage() {
	return (
		<div className="flex-grow h-full overflow-y-auto w-full">
			<div className="w-full max-w-5xl flex flex-col gap-6">
				<PageHeader
					title="Customize Style"
					description="Customize the color that feels right for your brand"
				/>
				<Separator />
				<Suspense fallback={<div>Loading...</div>}>
					<ColorPalette />
				</Suspense>
			</div>
		</div>
	);
}
