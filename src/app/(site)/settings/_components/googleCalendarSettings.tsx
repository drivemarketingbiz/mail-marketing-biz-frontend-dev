"use client";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { CalendarDays, Unlink } from "lucide-react";
import { Response } from "@/interfaces/response";
import { Badge } from "@/components/ui/badge";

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
		<div className="space-y-4">
			<h3 className="text-lg font-medium">Google Calendar</h3>

			{isConnected ? (
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<CalendarDays className="h-5 w-5" />
							<div>
								<p className="font-medium">{calendarConnection.data.email}</p>
								<p className="text-sm text-muted-foreground">
									Connected on{" "}
									{new Date(
										calendarConnection.data.createdAt
									).toLocaleDateString()}
								</p>
							</div>
						</div>
						<Badge
							variant={
								calendarConnection.data.isActive ? "default" : "secondary"
							}
						>
							{calendarConnection.data.isActive ? "Active" : "Inactive"}
						</Badge>
					</div>
					<Button
						variant="destructive"
						onClick={() => disconnectCalendar({ params: {}, body: {} })}
						loading={disconnecting}
						className="flex items-center gap-2"
					>
						<Unlink className="h-4 w-4" />
						Disconnect Calendar
					</Button>
				</div>
			) : (
				<Alert>
					<CalendarDays className="h-4 w-4" />
					<AlertTitle>Connect Google Calendar</AlertTitle>
					<AlertDescription>
						Connect your Google Calendar to sync appointments and events.
					</AlertDescription>
					<Button onClick={() => login()} loading={connecting} className="mt-2">
						Connect Google Calendar
					</Button>
				</Alert>
			)}
		</div>
	);
}
