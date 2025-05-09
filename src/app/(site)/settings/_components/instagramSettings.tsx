"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useSearchParams } from "next/navigation";
import {
	MessageSquare,
	Unlink,
	Check,
	Info,
	AlertCircle,
	Share2,
	Camera,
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

interface InstagramConnection {
	id: string;
	accountId: string;
	accountName: string;
	profilePictureUrl: string;
	isActive: boolean;
	permissions: string[];
	createdAt: string;
}

export default function InstagramSettings() {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const searchParams = useSearchParams();

	const redirectUri =
		"https://bc51-103-150-154-66.ngrok-free.app/settings?tab=integrations";

	const { data: instagramConnection, refetch } = useApiQuery<
		Response<InstagramConnection>
	>(["instagram-account"], "/social-media/accounts/instagram");

	const { mutate: connectInstagram, isPending: connecting } = useApiMutation(
		"/social-media/connect/instagram",
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Account Connected",
					description: "Instagram account has been connected successfully.",
				});
				refetch();
				window.history.replaceState(
					{},
					document.title,
					window.location.pathname + "?tab=integrations"
				);
			},
			onError: (error) => {
				console.error("Instagram connection error:", error);
				showErrorToast(error);
				window.history.replaceState(
					{},
					document.title,
					window.location.pathname + "?tab=integrations"
				);
			},
		}
	);

	const { mutate: disconnectInstagram, isPending: disconnecting } =
		useApiMutation("/social-media/disconnect/instagram", "DELETE", {
			onSuccess: () => {
				toast({
					title: "Account Disconnected",
					description: "Instagram account has been disconnected successfully.",
				});
				refetch();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	useEffect(() => {
		if (window.location.hash === "#_=_") {
			window.history.replaceState(
				{},
				document.title,
				window.location.pathname + window.location.search
			);
		}

		const code = searchParams.get("code");
		const tab = searchParams.get("tab");
		const state = searchParams.get("state");

		if (!redirectUri) return;

		if (code && tab === "integrations" && state === "instagram") {
			console.log("Processing Instagram OAuth callback with code:", code);
			console.log(
				"Using exact same redirect URI as auth request:",
				redirectUri
			);

			connectInstagram({
				params: {},
				body: {
					code,
					redirectUri: redirectUri,
				},
			});
		}
	}, [searchParams, redirectUri, connectInstagram]);

	const handleInstagramLogin = () => {
		if (!redirectUri) {
			showErrorToast(new Error("Redirect URI is not set"));
			return;
		}

		const appId = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID;
		if (!appId) {
			showErrorToast(new Error("Instagram App ID is not configured"));
			return;
		}

		// Use the same redirect URI that was set earlier
		const cleanRedirectUri = redirectUri;

		const permissions = [
			"instagram_business_basic",
			"instagram_business_content_publish",
			"instagram_business_manage_messages",
			"instagram_business_manage_comments",
		];

		const instagramAuthUrl = `https://www.instagram.com/oauth/authorize?client_id=${appId}&redirect_uri=${encodeURIComponent(
			cleanRedirectUri
		)}&scope=${permissions.join(",")}&response_type=code&state=instagram`;

		console.log(
			"Redirecting to Instagram auth with redirect_uri:",
			cleanRedirectUri
		);
		console.log("Complete Instagram auth URL:", instagramAuthUrl);

		window.location.href = instagramAuthUrl;
	};

	const isConnected = !!instagramConnection?.data;

	return (
		<Card
			className={cn(
				"border transition-all overflow-hidden",
				isConnected
					? "border-pink-500/20 bg-gradient-to-br from-pink-500/5 to-background"
					: "border-dashed"
			)}
		>
			<CardHeader className="pb-4">
				<div className="flex justify-between items-start">
					<div className="flex items-center gap-3">
						<div
							className={cn(
								"p-2.5 rounded-lg",
								isConnected ? "bg-pink-500/10" : "bg-muted"
							)}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className={cn(
									"h-5 w-5",
									isConnected ? "text-pink-500" : "text-muted-foreground"
								)}
							>
								<rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
								<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
								<line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
							</svg>
						</div>
						<div>
							<CardTitle className="text-base">Instagram</CardTitle>
							<CardDescription className="mt-1">
								{isConnected
									? "Connect with your audience through Instagram messaging"
									: "Connect your Instagram Professional account to manage messages and comments"}
							</CardDescription>
						</div>
					</div>
					{isConnected && (
						<Badge
							variant={
								instagramConnection.data.isActive ? "default" : "secondary"
							}
							className={cn(
								"px-2.5 py-1 text-xs font-medium",
								instagramConnection.data.isActive
									? "bg-green-500/10 text-green-600 hover:bg-green-500/20"
									: "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20"
							)}
						>
							<span className="flex items-center gap-1.5">
								{instagramConnection.data.isActive ? (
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
								src={
									instagramConnection.data.profilePictureUrl ||
									"https://placehold.co/100x100"
								}
								alt={instagramConnection.data.accountName}
								className="h-12 w-12 rounded-full border-2 border-pink-500/20"
							/>
							<div className="flex-grow min-w-0">
								<div className="flex items-center gap-2">
									<p className="font-medium text-sm">
										{instagramConnection.data.accountName}
									</p>
								</div>
								<p className="text-sm text-muted-foreground truncate">
									Account ID: {instagramConnection.data.accountId}
								</p>
								<div className="flex items-center gap-2 mt-1">
									<p className="text-xs text-muted-foreground">
										Connected on{" "}
										{new Date(
											instagramConnection.data.createdAt
										).toLocaleDateString()}
									</p>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-3 w-3 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												<p className="text-xs">
													Your Instagram messages will sync automatically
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

						{instagramConnection.data.isActive ? (
							<Alert className="bg-pink-500/5 border-pink-500/20">
								<MessageSquare className="h-4 w-4 text-pink-500" />
								<AlertTitle className="text-sm font-medium">
									Instagram Messaging
								</AlertTitle>
								<AlertDescription className="text-xs">
									You can now receive and respond to messages from your
									Instagram Professional account directly from this platform.
								</AlertDescription>
							</Alert>
						) : (
							<Alert className="bg-amber-500/5 border-amber-500/20">
								<AlertCircle className="h-4 w-4 text-amber-500" />
								<AlertTitle className="text-sm font-medium">
									Connection Issue
								</AlertTitle>
								<AlertDescription className="text-xs">
									Your Instagram account needs to be reconnected. Instagram may
									have revoked permissions or your token has expired.
								</AlertDescription>
							</Alert>
						)}

						<div className="flex items-center justify-between">
							{instagramConnection.data.isActive ? (
								<Button
									size="sm"
									type="button"
									variant="outline"
									className="w-full text-destructive border-destructive/20 hover:bg-destructive/5"
									onClick={() => disconnectInstagram({ params: {}, body: {} })}
									disabled={disconnecting}
									loading={disconnecting}
									icon={<Unlink className="h-4 w-4" />}
								>
									Disconnect
								</Button>
							) : (
								<div className="flex gap-3 w-full">
									<Button
										size="sm"
										type="button"
										variant="default"
										className="flex-1"
										onClick={handleInstagramLogin}
										disabled={connecting}
										loading={connecting}
									>
										Reconnect
									</Button>
									<Button
										size="sm"
										type="button"
										variant="outline"
										className="flex-1 text-destructive border-destructive/20 hover:bg-destructive/5"
										onClick={() =>
											disconnectInstagram({ params: {}, body: {} })
										}
										disabled={disconnecting}
										loading={disconnecting}
										icon={<Unlink className="h-4 w-4" />}
									>
										Disconnect
									</Button>
								</div>
							)}
						</div>
					</div>
				) : (
					<div className="space-y-4">
						<Alert
							variant="default"
							className="bg-pink-500/5 border-pink-500/20"
						>
							<AlertCircle className="h-4 w-4 text-pink-500" />
							<AlertTitle className="text-sm font-medium">
								Connect to Instagram
							</AlertTitle>
							<AlertDescription className="text-xs text-muted-foreground">
								Connecting your Instagram Professional account allows you to
								manage messages and comments from your audience.
							</AlertDescription>
						</Alert>

						<div className="grid grid-cols-2 gap-3">
							<div className="p-3 bg-muted rounded-lg">
								<div className="flex items-center gap-2">
									<MessageSquare className="h-4 w-4 text-muted-foreground" />
									<p className="text-sm font-medium">Direct Messages</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Respond to customer messages directly from this platform
								</p>
							</div>
							<div className="p-3 bg-muted rounded-lg">
								<div className="flex items-center gap-2">
									<Share2 className="h-4 w-4 text-muted-foreground" />
									<p className="text-sm font-medium">Comment Management</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Review and respond to comments on your Instagram content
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
				{isConnected ? null : (
					<Button
						onClick={handleInstagramLogin}
						size="sm"
						className="gap-2 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
						disabled={connecting}
						loading={connecting}
					>
						{connecting ? (
							<>Connecting...</>
						) : (
							<>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width="16"
									height="16"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
									className="h-4 w-4"
								>
									<rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
									<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
									<line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
								</svg>
								Connect with Instagram
							</>
						)}
					</Button>
				)}
			</CardFooter>
		</Card>
	);
}
