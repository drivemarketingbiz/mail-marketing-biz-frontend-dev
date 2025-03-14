"use client";

import { useEffect, useState } from "react";
import {
	PublicClientApplication,
	EventType,
	AuthenticationResult,
} from "@azure/msal-browser";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import axios from "axios";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import {
	CalendarDays,
	Unlink,
	Check,
	ExternalLink,
	Calendar,
	Shield,
	Info,
	AlertCircle,
} from "lucide-react";
import { Response } from "@/interfaces/response";
import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";

interface OutlookCalendarConnection {
	id: string;
	email: string;
	displayName: string;
	isActive: boolean;
	createdAt: string;
	tokenExpiresAt: string;
}

const msalConfig = {
	auth: {
		clientId: process.env.NEXT_PUBLIC_OUTLOOK_CLIENT_ID!,
		authority: "https://login.microsoftonline.com/common",
		redirectUri:
			typeof window !== "undefined" ? window.location.origin : undefined,
	},
	cache: {
		cacheLocation: "sessionStorage",
		storeAuthStateInCookie: false,
	},
};

// Initialize MSAL outside of the component
let msalInstance: PublicClientApplication | null = null;

// Function to get or create MSAL instance
const getMsalInstance = () => {
	if (!msalInstance) {
		msalInstance = new PublicClientApplication(msalConfig);
	}
	return msalInstance;
};

export default function OutlookCalendarSettings() {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [isMounted, setIsMounted] = useState(false);

	const { data: calendarConnection, refetch } = useApiQuery<
		Response<OutlookCalendarConnection>
	>(["outlook-calendar"], "/settings/outlook-calendar");

	const { mutate: connectCalendar, isPending: connecting } = useApiMutation(
		"/settings/outlook-calendar",
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Calendar Connected",
					description: "Outlook Calendar has been connected successfully.",
				});
				refetch();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const { mutate: disconnectCalendar, isPending: disconnecting } =
		useApiMutation("/settings/outlook-calendar", "DELETE", {
			onSuccess: () => {
				toast({
					title: "Calendar Disconnected",
					description: "Outlook Calendar has been disconnected successfully.",
				});
				refetch();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	useEffect(() => {
		setIsMounted(true);
	}, []);

	useEffect(() => {
		if (isMounted) {
			const msal = getMsalInstance();
			msal
				.initialize()
				.then(() => {
					msal
						.handleRedirectPromise()
						.then((authResult) => {
							if (authResult) {
								handleAuthResult(authResult);
							}
						})
						.catch((error) => {
							console.error("Error handling redirect:", error);
							showErrorToast(error);
						});
				})
				.catch((error) => {
					console.error("Error initializing MSAL:", error);
					showErrorToast(error);
				});
		}
	}, [isMounted]);

	const handleAuthResult = async (authResult: AuthenticationResult) => {
		try {
			const { accessToken, account } = authResult;
			if (account) {
				connectCalendar({
					params: {},
					body: {
						email: account.username,
						displayName: account.name || account.username,
						accessToken,
						tokenExpiresAt: authResult.expiresOn
							? new Date(authResult.expiresOn)
							: new Date(),
					},
				});
			}
		} catch (error) {
			console.error("Error handling auth result:", error);
			showErrorToast(error as any);
		}
	};

	const handleOutlookLogin = async () => {
		try {
			const msal = getMsalInstance();
			await msal.loginRedirect({
				scopes: ["Calendars.ReadWrite", "User.Read"],
			});
		} catch (error) {
			console.error("Error during Outlook authentication:", error);
			showErrorToast(error as any);
		}
	};

	// Don't render anything until the component is mounted
	if (!isMounted) {
		return null;
	}

	const isConnected = !!calendarConnection?.data;

	return (
		<Card
			className={cn(
				"border transition-all overflow-hidden",
				isConnected
					? "border-primary/20 bg-gradient-to-br from-primary/5 to-background"
					: "border-dashed"
			)}
		>
			<CardHeader className="pb-4">
				<div className="flex justify-between items-start">
					<div className="flex items-center gap-3">
						<div
							className={cn(
								"p-2.5 rounded-lg",
								isConnected ? "bg-primary/10" : "bg-muted"
							)}
						>
							<Calendar
								className={cn(
									"h-5 w-5",
									isConnected ? "text-primary" : "text-muted-foreground"
								)}
							/>
						</div>
						<div>
							<CardTitle className="text-base">Outlook Calendar</CardTitle>
							<CardDescription className="mt-1">
								{isConnected
									? "Sync appointments and events with Outlook Calendar"
									: "Connect your Outlook Calendar to sync appointments and events"}
							</CardDescription>
						</div>
					</div>
				</div>
			</CardHeader>

			<CardContent className="pb-4">
				{isConnected ? (
					<div className="space-y-4">
						<div className="flex items-center gap-4 p-4 bg-background rounded-lg border">
							<div className="flex-grow min-w-0">
								<div className="flex items-center gap-2">
									<p className="font-medium text-sm">
										{calendarConnection.data.displayName}
									</p>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Badge
													variant="default"
													className="h-5 px-1 text-xs border-green-500/30 text-green-600 bg-green-500/10"
												>
													<Check className="h-3 w-3 mr-0.5" />
													Connected
												</Badge>
											</TooltipTrigger>
											<TooltipContent>
												<p className="text-xs">
													Active Outlook Calendar connection
												</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<p className="text-sm text-muted-foreground truncate">
									{calendarConnection.data.email}
								</p>
								<div className="flex items-center gap-2 mt-1">
									<p className="text-xs text-muted-foreground">
										Connected on{" "}
										{new Date(
											calendarConnection.data.createdAt
										).toLocaleDateString()}
									</p>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-3 w-3 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												<p className="text-xs">
													Your calendar events will sync automatically
												</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
							</div>
							<div className="flex-shrink-0 bg-green-500/10 p-2 rounded-full">
								<Check className="h-5 w-5 text-green-600" />
							</div>
						</div>

						<div className="grid grid-cols-2 gap-3">
							<div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
								<div className="flex items-center gap-2">
									<CalendarDays className="h-4 w-4 text-primary" />
									<p className="text-sm font-medium">Event Sync</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Your events will sync automatically with your marketing
									campaigns
								</p>
							</div>
							<div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
								<div className="flex items-center gap-2">
									<Shield className="h-4 w-4 text-primary" />
									<p className="text-sm font-medium">Privacy Protected</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									We only access calendar data needed for scheduling
								</p>
							</div>
						</div>
					</div>
				) : (
					<div className="space-y-4">
						<Alert variant="default" className="bg-primary/5 border-primary/20">
							<AlertCircle className="h-4 w-4 text-primary" />
							<AlertTitle className="text-sm font-medium">
								Connect your calendar
							</AlertTitle>
							<AlertDescription className="text-xs text-muted-foreground">
								Connecting your Outlook Calendar allows automatic syncing of
								appointments and events. We only request the minimum permissions
								needed.
							</AlertDescription>
						</Alert>

						<div className="grid grid-cols-2 gap-3">
							<div className="p-3 bg-muted rounded-lg">
								<div className="flex items-center gap-2">
									<CalendarDays className="h-4 w-4 text-muted-foreground" />
									<p className="text-sm font-medium">Event Sync</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Sync events between your calendar and marketing campaigns
								</p>
							</div>
							<div className="p-3 bg-muted rounded-lg">
								<div className="flex items-center gap-2">
									<Shield className="h-4 w-4 text-muted-foreground" />
									<p className="text-sm font-medium">Privacy Protected</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									We only access calendar data needed for scheduling
								</p>
							</div>
						</div>
					</div>
				)}
			</CardContent>

			<CardFooter
				className={cn(
					"flex justify-end py-3",
					isConnected ? "bg-background/80 border-t border-border/50" : ""
				)}
			>
				{isConnected ? (
					<Button
						variant="destructive"
						size="sm"
						onClick={() => disconnectCalendar({ params: {}, body: {} })}
						disabled={disconnecting}
						className="flex items-center gap-2"
					>
						{disconnecting ? (
							<>Disconnecting...</>
						) : (
							<>
								<Unlink className="h-4 w-4" />
								Disconnect Calendar
							</>
						)}
					</Button>
				) : (
					<Button
						onClick={handleOutlookLogin}
						disabled={connecting || !process.env.NEXT_PUBLIC_OUTLOOK_CLIENT_ID}
						size="sm"
						className="gap-2 bg-[#0078D4] hover:bg-[#106EBE] text-white"
					>
						{connecting ? (
							<>Connecting...</>
						) : (
							<>
								<svg className="h-4 w-4" viewBox="0 0 23 23">
									<path
										fill="currentColor"
										d="M23 12c0 6.627-5.373 12-12 12S-1 18.627-1 12 4.373 0 11 0s12 5.373 12 12z"
									/>
									<path
										fill="#FFF"
										d="M12.294 5.586h-4.59v11.828h4.59c3.309 0 5.995-2.686 5.995-5.995s-2.686-5.833-5.995-5.833zm0 10.414h-3.176V7h3.176c2.363 0 4.281 1.918 4.281 4.281s-1.918 4.719-4.281 4.719z"
									/>
								</svg>
								Connect with Outlook
							</>
						)}
					</Button>
				)}
			</CardFooter>
		</Card>
	);
}
