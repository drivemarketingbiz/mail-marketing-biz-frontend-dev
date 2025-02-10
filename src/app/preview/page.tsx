"use client";

import { useEffect, useState } from "react";
import { ElementPreview } from "../(site)/lead-forms/builder/_components/elementPreviews";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

interface PreviewData {
	name: string;
	elements: any[];
	theme: {
		colors: {
			primary: string;
			secondary: string;
		};
	};
	complianceMessage: string;
}

export default function PreviewPage() {
	const [previewData, setPreviewData] = useState<PreviewData | null>(null);

	useEffect(() => {
		// Get preview data from localStorage
		const data = localStorage.getItem("formPreview");
		if (data) {
			setPreviewData(JSON.parse(data));
		}

		// Update CSS variables for theme
		if (previewData?.theme) {
			const root = document.documentElement;
			root.style.setProperty(
				"--theme-primary",
				previewData.theme.colors.primary
			);
			root.style.setProperty(
				"--theme-secondary",
				previewData.theme.colors.secondary
			);
		}
	}, [previewData?.theme]);

	if (!previewData) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-muted/10">
				<p>No preview data available</p>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-zinc-50">
			{/* Preview notification bar */}
			<div className="fixed top-0 left-0 right-0 bg-primary/10 border-b p-2 backdrop-blur-sm">
				<div className="max-w-screen-lg mx-auto flex items-center gap-2 text-sm text-primary">
					<AlertCircle className="h-4 w-4" />
					<p>
						This is a preview of how your form will appear when embedded on your
						website
					</p>
				</div>
			</div>

			{/* Form preview */}
			<div className="min-h-screen flex items-center justify-center p-6 pt-16">
				<div className="w-full max-w-[500px] bg-white border border-zinc-200 rounded-lg p-8 shadow-sm">
					<div className="mb-8">
						<h2 className="text-2xl font-semibold text-zinc-900">
							{previewData.name || "Untitled Form"}
						</h2>
						<div className="mt-2 h-1 w-20 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)]" />
					</div>

					<div className="space-y-6">
						{previewData.elements.map((element) => (
							<ElementPreview key={element.id} element={element} />
						))}

						{previewData.complianceMessage && (
							<div className="mt-6 p-3 rounded-lg bg-zinc-50 border border-zinc-100">
								<p className="text-sm text-zinc-600">
									{previewData.complianceMessage}
								</p>
							</div>
						)}

						<Button className="w-full mt-8 bg-[var(--theme-primary)] hover:bg-[var(--theme-secondary)] text-white transition-all duration-300">
							Submit Form
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
