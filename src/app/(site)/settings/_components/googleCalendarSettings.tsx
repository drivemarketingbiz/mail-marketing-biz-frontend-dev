"use client";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { CalendarDays, Unlink } from "lucide-react";
import { Response } from "@/interfaces/response";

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
		scope: "https://www.googleapis.com/auth/calendar",
		onSuccess: async (tokenResponse) => {
			try {
				const userInfo = await axios.get(
					"https://www.googleapis.com/oauth2/v3/userinfo",
					{
						headers: {
							Authorization: `Bearer ${tokenResponse.access_token}`,
						},
					}
				);

				connectCalendar({
					params: {},
					body: {
						...userInfo.data,
						accessToken: tokenResponse.access_token,
					},
				});
			} catch (error: any) {
				showErrorToast(error);
			}
		},
		onError: (error) => showErrorToast(error),
	});

	return (
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div className="space-y-2">
						<CardTitle>Google Calendar</CardTitle>
						<CardDescription>
							Connect your Google Calendar to sync appointments
						</CardDescription>
					</div>
					<div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
						<CalendarDays className="h-6 w-6 text-primary" />
					</div>
				</div>
			</CardHeader>
			<CardContent>
				{calendarConnection?.data?.isActive ? (
					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<div className="space-y-1">
								<p className="text-sm font-medium">Connected Account</p>
								<p className="text-sm text-muted-foreground">
									{calendarConnection.data.email}
								</p>
							</div>
							<Button
								variant="destructive"
								onClick={() => disconnectCalendar({ params: {}, body: {} })}
								loading={disconnecting}
							>
								<Unlink className="mr-2 h-4 w-4" />
								Disconnect
							</Button>
						</div>
					</div>
				) : (
					<Button onClick={() => login()} loading={connecting}>
						<CalendarDays className="mr-2 h-4 w-4" />
						Connect Google Calendar
					</Button>
				)}
			</CardContent>
		</Card>
	);
}
