"use client";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useGoogleLogin } from "@react-oauth/google";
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
import { Separator } from "@/components/ui/separator";

interface GoogleCalendarConnection {
	createdAt: string;
	email: string;
	email_verified: boolean;
	family_name: string;
	given_name: string;
	id: string;
	isActive: boolean;
	name: string;
	picture: string;
	sub: string;
}

export default function GoogleCalendarSettings() {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const { data: calendarConnection, refetch } = useApiQuery<
		Response<GoogleCalendarConnection>
	>(["google-calendar"], "/settings/google-calendar");

	const { mutate: connectCalendar, isPending: connecting } = useApiMutation(
		"/settings/google-calendar",
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Calendar Connected",
					description: "Google Calendar has been connected successfully.",
				});
				refetch();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const { mutate: disconnectCalendar, isPending: disconnecting } =
		useApiMutation("/settings/google-calendar", "DELETE", {
			onSuccess: () => {
				toast({
					title: "Calendar Disconnected",
					description: "Google Calendar has been disconnected successfully.",
				});
				refetch();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const login = useGoogleLogin({
		onSuccess: async (codeResponse) => {
			try {
				const tokens = await axios.post("https://oauth2.googleapis.com/token", {
					code: codeResponse.code,
					client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
					client_secret: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET,
					redirect_uri: window.location.origin,
					grant_type: "authorization_code",
				});

				// Get user info using the access token
				const userInfo = await axios.get(
					"https://www.googleapis.com/oauth2/v3/userinfo",
					{
						headers: {
							Authorization: `Bearer ${tokens.data.access_token}`,
						},
					}
				);

				// Calculate token expiration time
				const expiresInSeconds = tokens.data.expires_in || 3600; // Default to 1 hour if not provided
				const expirationDate = new Date();
				expirationDate.setSeconds(
					expirationDate.getSeconds() + expiresInSeconds
				);

				connectCalendar({
					params: {},
					body: {
						email: userInfo.data.email,
						email_verified: userInfo.data.email_verified,
						given_name: userInfo.data.given_name,
						name: userInfo.data.name,
						picture: userInfo.data.picture,
						sub: userInfo.data.sub,
						accessToken: tokens.data.access_token,
						refreshToken: tokens.data.refresh_token,
						tokenExpiresAt: expirationDate.toISOString(),
					},
				});
			} catch (error) {
				console.error("Error exchanging code for tokens:", error);
				showErrorToast(error as any);
			}
		},
		flow: "auth-code",
		scope:
			"https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email",
	});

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
							<CardTitle className="text-base">Google Calendar</CardTitle>
							<CardDescription className="mt-1">
								{isConnected
									? "Sync appointments and events with Google Calendar"
									: "Connect your Google Calendar to sync appointments and events"}
							</CardDescription>
						</div>
					</div>
					{isConnected && (
						<Badge
							variant={
								calendarConnection.data.isActive ? "default" : "secondary"
							}
							className={cn(
								"px-2.5 py-1 text-xs font-medium",
								calendarConnection.data.isActive
									? "bg-green-500/10 text-green-600 hover:bg-green-500/20"
									: "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20"
							)}
						>
							<span className="flex items-center gap-1.5">
								{calendarConnection.data.isActive ? (
									<>
										<span className="relative flex h-2 w-2">
											<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
											<span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
										</span>
										Active
									</>
								) : (
									<>
										<span className="relative flex h-2 w-2">
											<span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
										</span>
										Inactive
									</>
								)}
							</span>
						</Badge>
					)}
				</div>
			</CardHeader>

			{isConnected && <Separator className="mb-4" />}

			<CardContent className="pb-4">
				{isConnected ? (
					<div className="space-y-4">
						<div className="flex items-center gap-4 p-4 bg-background rounded-lg border">
							<img
								src={calendarConnection.data.picture}
								alt={calendarConnection.data.name}
								className="h-12 w-12 rounded-full border-2 border-primary/20"
							/>
							<div className="flex-grow min-w-0">
								<div className="flex items-center gap-2">
									<p className="font-medium text-sm">
										{calendarConnection.data.name}
									</p>
									{calendarConnection.data.email_verified && (
										<TooltipProvider>
											<Tooltip>
												<TooltipTrigger asChild>
													<Badge
														variant="default"
														className="h-5 px-1 text-xs border-green-500/30 text-green-600 bg-green-500/10"
													>
														<Check className="h-3 w-3 mr-0.5" />
														Verified
													</Badge>
												</TooltipTrigger>
												<TooltipContent>
													<p className="text-xs">Email verified by Google</p>
												</TooltipContent>
											</Tooltip>
										</TooltipProvider>
									)}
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
								Connecting your Google Calendar allows automatic syncing of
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
						onClick={() => login()}
						disabled={connecting}
						size="sm"
						className="gap-2 bg-[#4285F4] hover:bg-[#3367D6] text-white"
					>
						{connecting ? (
							<>Connecting...</>
						) : (
							<>
								<svg className="h-4 w-4" viewBox="0 0 24 24">
									<path
										fill="currentColor"
										d="M12 0C5.372 0 0 5.373 0 12s5.372 12 12 12c6.627 0 12-5.373 12-12S18.627 0 12 0zm.14 19.018c-3.868 0-7-3.14-7-7.018c0-3.878 3.132-7.018 7-7.018c1.89 0 3.47.697 4.682 1.829l-1.974 1.978v-.004c-.735-.702-1.667-1.062-2.708-1.062c-2.31 0-4.187 1.956-4.187 4.273c0 2.315 1.877 4.277 4.187 4.277c2.096 0 3.522-1.202 3.816-2.852H12.14v-2.737h6.585c.088.47.135.96.135 1.474c0 4.01-2.677 6.86-6.72 6.86z"
									/>
								</svg>
								Connect with Google
							</>
						)}
					</Button>
				)}
			</CardFooter>
		</Card>
	);
}
