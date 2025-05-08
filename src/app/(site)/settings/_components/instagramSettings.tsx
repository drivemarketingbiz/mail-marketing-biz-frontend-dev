"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import axios from "axios";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useSearchParams } from "next/navigation";
import {
	Image,
	Unlink,
	Check,
	Shield,
	Info,
	AlertCircle,
	Users,
	Share2,
	Instagram,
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
	createdAt: string;
}

export default function InstagramSettings() {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [redirectUri, setRedirectUri] = useState("");
	const searchParams = useSearchParams();

	// Initialize redirectUri after component mounts to avoid SSR issues
	useEffect(() => {
		setRedirectUri(window.location.origin + "/settings?tab=integrations");
	}, []);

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
		const state = searchParams.get("state");
		const tab = searchParams.get("tab");

		if (!redirectUri) return;

		if (code && tab === "integrations" && state === "instagram") {
			console.log("Processing Instagram OAuth callback with code:", code);

			const cleanRedirectUri =
				window.location.origin + "/settings?tab=integrations";

			connectInstagram({
				params: {},
				body: {
					code,
					redirectUri: cleanRedirectUri,
				},
			});
		}
	}, [searchParams]);

	const handleInstagramLogin = () => {
		// Ensure redirectUri is set
		if (!redirectUri) {
			showErrorToast(new Error("Redirect URI is not set"));
			return;
		}

		// Get app ID from environment variables
		const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
		if (!appId) {
			showErrorToast(new Error("Facebook App ID is not configured"));
			return;
		}

		// Define the permissions needed for Instagram Business
		const permissions = [
			"instagram_basic",
			"instagram_content_publish",
			"instagram_manage_messages",
			"pages_show_list", // Required to get connected Instagram accounts
			"pages_read_engagement",
		];

		// Use a clean version of the redirect URI
		const cleanRedirectUri =
			window.location.origin + "/settings?tab=integrations";

		// Construct the Facebook OAuth URL (Instagram uses Facebook's OAuth)
		const instagramAuthUrl = `https://www.facebook.com/v17.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(
			cleanRedirectUri
		)}&scope=${permissions.join(
			","
		)}&response_type=code&state=instagram&auth_type=rerequest`;

		console.log("Redirecting to Instagram auth:", instagramAuthUrl);

		// Open the Instagram/Facebook login dialog
		window.location.href = instagramAuthUrl;
	};

	const isConnected = !!instagramConnection?.data;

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
							<Instagram
								className={cn(
									"h-5 w-5",
									isConnected ? "text-primary" : "text-muted-foreground"
								)}
							/>
						</div>
						<div>
							<CardTitle className="text-base">Instagram</CardTitle>
							<CardDescription className="mt-1">
								{isConnected
									? "Manage direct messages and engage with your Instagram audience"
									: "Connect your Instagram business account to handle direct messages"}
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
								src={instagramConnection.data.profilePictureUrl}
								alt={instagramConnection.data.accountName}
								className="h-12 w-12 rounded-full border-2 border-primary/20"
							/>
							<div className="flex-grow min-w-0">
								<div className="flex items-center gap-2">
									<p className="font-medium text-sm">
										{instagramConnection.data.accountName}
									</p>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Badge
													variant="default"
													className="h-5 px-1 text-xs border-pink-500/30 text-pink-600 bg-pink-500/10"
												>
													<Check className="h-3 w-3 mr-0.5" />
													Connected
												</Badge>
											</TooltipTrigger>
											<TooltipContent>
												<p className="text-xs">Verified Instagram Connection</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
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

						<Alert className="bg-pink-500/5 border-pink-500/20">
							<Image className="h-4 w-4 text-pink-500" />
							<AlertTitle className="text-sm font-medium">
								Instagram Direct Messages
							</AlertTitle>
							<AlertDescription className="text-xs">
								You can now receive and respond to direct messages from your
								Instagram business account directly from this platform.
							</AlertDescription>
						</Alert>

						<div className="flex items-center justify-between">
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
						</div>
					</div>
				) : (
					<div className="space-y-4">
						<Alert variant="default" className="bg-primary/5 border-primary/20">
							<AlertCircle className="h-4 w-4 text-primary" />
							<AlertTitle className="text-sm font-medium">
								Connect to Instagram
							</AlertTitle>
							<AlertDescription className="text-xs text-muted-foreground">
								Connecting your Instagram business account allows you to manage
								direct messages from your customers.
							</AlertDescription>
						</Alert>

						<div className="grid grid-cols-2 gap-3">
							<div className="p-3 bg-muted rounded-lg">
								<div className="flex items-center gap-2">
									<Image className="h-4 w-4 text-muted-foreground" />
									<p className="text-sm font-medium">Message Management</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Respond to direct messages directly from this platform
								</p>
							</div>
							<div className="p-3 bg-muted rounded-lg">
								<div className="flex items-center gap-2">
									<Share2 className="h-4 w-4 text-muted-foreground" />
									<p className="text-sm font-medium">Business Account</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Requires an Instagram business account connected to Facebook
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
						className="gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
						disabled={connecting}
						loading={connecting}
					>
						{connecting ? (
							<>Connecting...</>
						) : (
							<>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
									fill="white"
									className="h-4 w-4"
								>
									<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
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
