"use client";

import { FlowBuilder } from "./_components/flowbuilder";
import { Button } from "@/components/ui/button";
import { RiSaveFill, RiPlayFill, RiEyeFill } from "react-icons/ri";

export default function OnboardingPage() {
	const handleSaveFlow = () => {
		console.log("Saving onboarding flow...");
	};

	const handlePreviewFlow = () => {
		console.log("Previewing onboarding flow...");
	};

	const handlePublishFlow = () => {
		console.log("Publishing onboarding flow...");
	};

	return (
		<div className="h-full flex flex-col space-y-4">
			<div className="flex items-center justify-between border-b pb-4">
				<div>
					<h1 className="text-2xl font-bold">Onboarding Flow Builder</h1>
					<p className="text-sm text-muted-foreground">
						Design your user onboarding experience
					</p>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={handlePreviewFlow}>
						<RiEyeFill className="h-4 w-4 mr-2" />
						Preview
					</Button>
					<Button variant="outline" onClick={handleSaveFlow}>
						<RiSaveFill className="h-4 w-4 mr-2" />
						Save
					</Button>
					<Button onClick={handlePublishFlow}>
						<RiPlayFill className="h-4 w-4 mr-2" />
						Publish
					</Button>
				</div>
			</div>
			<FlowBuilder />
		</div>
	);
}
