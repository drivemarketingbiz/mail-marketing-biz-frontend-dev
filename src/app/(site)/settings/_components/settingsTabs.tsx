"use client";

import { useState, useEffect, Suspense } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import SettingsForm from "../form";
import TwilioSettings from "./twilioSettings";
import GoogleCalendarSettings from "./googleCalendarSettings";
import OutlookCalendarSettings from "./outlookCalendarSettings";
import SignInLinkSettings from "./signInLinkSettings";
import NotificationSettings from "./notificationSettings";
import BlackoutDatesSettings from "./blackoutDatesSettings";
import FacebookSettings from "./facebookSettings";
import InstagramSettings from "./instagramSettings";
import {
	UserCog,
	MessageSquare,
	Link as LinkIcon,
	Mail,
	ExternalLink,
	Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useRouter, useSearchParams } from "next/navigation";
import { SettingsActionGuard } from "@/components/settingsActionGuard";

type SettingsTab = {
	id: string;
	label: string;
	icon: React.ReactNode;
	description: string;
};

// Create a separate component that uses useSearchParams
function SettingsTabsContent() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const tabParam = searchParams.get("tab");
	const [activeTab, setActiveTab] = useState<string>(tabParam || "account");

	const code = searchParams.get("code");
	const state = searchParams.get("state");

	// Update the URL when the active tab changes
	const handleTabChange = (tabId: string) => {
		setActiveTab(tabId);
		router.push(`/settings?tab=${tabId}`, { scroll: false });
	};

	// Sync the active tab with the URL parameter when it changes
	useEffect(() => {
		if (tabParam && tabParam !== activeTab) {
			setActiveTab(tabParam);
		}
	}, [tabParam, activeTab]);

	useEffect(() => {
		if (code && state && state === "instagram") {
			router.push(`/settings?tab=integrations&code=${code}&state=${state}`);
		}
	}, [code, state]);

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
			id: "notifications",
			label: "Notifications",
			icon: <Bell className="h-4 w-4" />,
			description: "Manage your notification preferences",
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
						<div className="flex flex-col gap-4">
							<h3 className="text-lg font-medium">Personal Information</h3>
							<Card className="border">
								<CardHeader className="pb-3">
									<div className="flex items-center gap-2">
										<div className="bg-primary/10 p-2 rounded-full">
											<UserCog className="h-5 w-5 text-primary" />
										</div>
										<CardTitle className="text-base">Profile Details</CardTitle>
									</div>
									<CardDescription>
										Update your personal information
									</CardDescription>
								</CardHeader>
								<CardContent>
									<SettingsForm />
								</CardContent>
							</Card>
						</div>

						<div className="flex flex-col gap-4">
							<h3 className="text-lg font-medium">Security & Access</h3>
							<Card className="border">
								<CardHeader className="pb-3">
									<div className="flex items-center gap-2">
										<div className="bg-primary/10 p-2 rounded-full">
											<LinkIcon className="h-5 w-5 text-primary/60" />
										</div>
										<CardTitle className="text-base">
											Magic Sign-in Link
										</CardTitle>
									</div>
									<CardDescription>
										Sign in quickly without a password on any device
									</CardDescription>
								</CardHeader>
								<CardContent>
									<SettingsActionGuard>
										<SignInLinkSettings
											hideTitle={true}
											hideDescription={true}
										/>
									</SettingsActionGuard>
								</CardContent>
							</Card>
						</div>
					</div>
				)}

				{activeTab === "sms" && (
					<SettingsActionGuard>
						<TwilioSettings />
					</SettingsActionGuard>
				)}

				{activeTab === "notifications" && (
					<SettingsActionGuard>
						<NotificationSettings />
					</SettingsActionGuard>
				)}

				{activeTab === "integrations" && (
					<div className="space-y-8">
						<div className="flex flex-col gap-4">
							<h3 className="text-lg font-medium">Social Media Integrations</h3>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<SettingsActionGuard>
									<FacebookSettings />
								</SettingsActionGuard>
								<SettingsActionGuard>
									<InstagramSettings />
								</SettingsActionGuard>
							</div>
						</div>

						<Separator />

						<div className="flex flex-col gap-4">
							<h3 className="text-lg font-medium">Connected Integrations</h3>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<SettingsActionGuard>
									<GoogleCalendarSettings />
								</SettingsActionGuard>
								<SettingsActionGuard>
									<OutlookCalendarSettings />
								</SettingsActionGuard>
							</div>
							<SettingsActionGuard>
								<BlackoutDatesSettings />
							</SettingsActionGuard>
						</div>

						<Separator />

						<div className="flex flex-col gap-4">
							<h3 className="text-lg font-medium">Available Integrations</h3>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								{/* Integration Request Card */}
								<Card className="border border-dashed hover:border-primary/50 transition-all group">
									<CardHeader className="pb-2">
										<div className="flex justify-between items-start">
											<div className="bg-muted p-2 rounded-lg">
												<ExternalLink className="h-5 w-5 text-muted-foreground" />
											</div>
										</div>
										<CardTitle className="text-base mt-3">
											Request Integration
										</CardTitle>
										<CardDescription>
											Don't see what you need? Let us know!
										</CardDescription>
									</CardHeader>
									<CardContent className="pb-2 text-sm text-muted-foreground">
										<p>
											We're constantly adding new integrations. If you need a
											specific integration, let us know and we'll prioritize it.
										</p>
									</CardContent>
									<CardFooter>
										<SettingsActionGuard>
											<Button
												variant="outline"
												className="w-full text-sm"
												onClick={() =>
													window.open(
														"mailto:support@example.com?subject=Integration Request",
														"_blank"
													)
												}
											>
												<Mail className="h-3.5 w-3.5 mr-2" />
												Request Integration
											</Button>
										</SettingsActionGuard>
									</CardFooter>
								</Card>
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

export default function SettingsTabs() {
	return (
		<Suspense
			fallback={<div className="w-full space-y-6">Loading settings...</div>}
		>
			<SettingsTabsContent />
		</Suspense>
	);
}
