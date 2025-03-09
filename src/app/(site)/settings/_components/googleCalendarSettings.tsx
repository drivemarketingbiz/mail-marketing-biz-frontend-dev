"use client";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { CalendarDays, Unlink, Check, ExternalLink } from "lucide-react";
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

				connectCalendar({
					params: {},
					body: {
						access_token: tokens.data.access_token,
						refresh_token: tokens.data.refresh_token,
					},
				});
			} catch (error) {
				console.error("Error exchanging code for tokens:", error);
				showErrorToast(error as any);
			}
		},
		flow: "auth-code",
		scope: "https://www.googleapis.com/auth/calendar",
	});

	const isConnected = !!calendarConnection?.data;

	return (
		<Card
			className={cn(
				"border transition-all overflow-hidden",
				isConnected ? "border-primary/20 bg-primary/5" : "border-dashed"
			)}
		>
			<CardHeader className="pb-2">
				<div className="flex justify-between items-start">
					<div
						className={cn(
							"p-2 rounded-lg",
							isConnected ? "bg-primary/10" : "bg-muted"
						)}
					>
						<CalendarDays
							className={cn(
								"h-5 w-5",
								isConnected ? "text-primary" : "text-muted-foreground"
							)}
						/>
					</div>
					{isConnected && (
						<Badge
							variant={
								calendarConnection.data.isActive ? "default" : "secondary"
							}
						>
							{calendarConnection.data.isActive ? "Active" : "Inactive"}
						</Badge>
					)}
				</div>
				<CardTitle className="text-base mt-3">Google Calendar</CardTitle>
				<CardDescription>
					{isConnected
						? "Sync appointments and events with Google Calendar"
						: "Connect your Google Calendar to sync appointments and events"}
				</CardDescription>
			</CardHeader>

			<CardContent className="pb-2">
				{isConnected ? (
					<div className="flex items-center gap-3 p-3 bg-background/80 rounded-lg">
						<img
							src={calendarConnection.data.picture}
							alt={calendarConnection.data.name}
							className="h-8 w-8 rounded-full"
						/>
						<div className="flex-grow min-w-0">
							<p className="font-medium text-sm truncate">
								{calendarConnection.data.email}
							</p>
							<p className="text-xs text-muted-foreground">
								Connected on{" "}
								{new Date(
									calendarConnection.data.createdAt
								).toLocaleDateString()}
							</p>
						</div>
						<Check className="h-4 w-4 text-green-500 flex-shrink-0" />
					</div>
				) : (
					<p className="text-sm text-muted-foreground">
						Connect to schedule appointments, manage availability, and sync
						events between your calendar and marketing campaigns.
					</p>
				)}
			</CardContent>

			<CardFooter
				className={cn(
					"flex justify-end",
					isConnected ? "bg-background/50" : ""
				)}
			>
				{isConnected ? (
					<Button
						variant="destructive"
						size="sm"
						onClick={() => disconnectCalendar({ params: {}, body: {} })}
						loading={disconnecting}
						className="flex items-center gap-2"
					>
						<Unlink className="h-4 w-4" />
						Disconnect
					</Button>
				) : (
					<Button
						onClick={() => login()}
						loading={connecting}
						size="sm"
						className="gap-2"
					>
						Connect
						<ExternalLink className="h-3.5 w-3.5" />
					</Button>
				)}
			</CardFooter>
		</Card>
	);
}
