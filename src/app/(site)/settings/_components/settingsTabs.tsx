"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import SettingsForm from "../form";
import TwilioSettings from "./twilioSettings";
import GoogleCalendarSettings from "./googleCalendarSettings";
import SignInLinkSettings from "./signInLinkSettings";
import { UserCog, MessageSquare, Link as LinkIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type SettingsTab = {
	id: string;
	label: string;
	icon: React.ReactNode;
	description: string;
};

export default function SettingsTabs() {
	const [activeTab, setActiveTab] = useState<string>("account");

	const tabs: SettingsTab[] = [
		{
			id: "account",
			label: "Account",
			icon: <UserCog className="h-4 w-4" />,
			description: "Manage your personal information and sign-in preferences",
		},
		{
			id: "sms",
			label: "SMS",
			icon: <MessageSquare className="h-4 w-4" />,
			description: "Configure SMS settings and A2P 10DLC registration",
		},
		{
			id: "integrations",
			label: "Integrations",
			icon: <LinkIcon className="h-4 w-4" />,
			description: "Connect with third-party services and applications",
		},
	];

	return (
		<div className="w-full space-y-6">
			{/* Horizontal Tab Navigation */}
			<div className="overflow-x-auto pb-2">
				<div className="flex gap-2 min-w-max">
					{tabs.map((tab) => (
						<Button
							key={tab.id}
							variant={activeTab === tab.id ? "default" : "outline"}
							onClick={() => setActiveTab(tab.id)}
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

			{/* Active Tab Description */}
			<div className="flex flex-col gap-2">
				<h2 className="text-xl font-semibold">
					{tabs.find((t) => t.id === activeTab)?.label}
				</h2>
				<p className="text-muted-foreground text-sm">
					{tabs.find((t) => t.id === activeTab)?.description}
				</p>
			</div>

			<Separator />

			{/* Content Area */}
			<div className="pt-2">
				{activeTab === "account" && (
					<div className="space-y-8">
						<SettingsForm />

						<Separator />

						<SignInLinkSettings />
					</div>
				)}

				{activeTab === "sms" && <TwilioSettings />}

				{activeTab === "integrations" && (
					<div className="space-y-8">
						<GoogleCalendarSettings />

						<Separator />

						<div>
							<h3 className="text-lg font-medium mb-4">
								Available Integrations
							</h3>
							<Card className="bg-muted/50 border-dashed">
								<CardContent className="flex flex-col items-center justify-center py-8">
									<p className="text-muted-foreground text-center">
										More integrations coming soon!
									</p>
								</CardContent>
							</Card>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
