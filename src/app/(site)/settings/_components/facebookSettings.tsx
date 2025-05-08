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
	Facebook,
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

interface FacebookConnection {
	id: string;
	accountId: string;
	accountName: string;
	profilePictureUrl: string;
	isActive: boolean;
	createdAt: string;
}

export default function FacebookSettings() {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [redirectUri, setRedirectUri] = useState("");
	const searchParams = useSearchParams();

	useEffect(() => {
		setRedirectUri(window.location.origin + "/settings?tab=integrations");
	}, []);

	const { data: facebookConnection, refetch } = useApiQuery<
		Response<FacebookConnection>
	>(["facebook-account"], "/social-media/accounts/facebook");

	const { mutate: connectFacebook, isPending: connecting } = useApiMutation(
		"/social-media/connect/facebook",
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Account Connected",
					description: "Facebook account has been connected successfully.",
				});
				refetch();
				window.history.replaceState(
					{},
					document.title,
					window.location.pathname + "?tab=integrations"
				);
			},
			onError: (error) => {
				console.error("Facebook connection error:", error);
				showErrorToast(error);
				window.history.replaceState(
					{},
					document.title,
					window.location.pathname + "?tab=integrations"
				);
			},
		}
	);

	const { mutate: disconnectFacebook, isPending: disconnecting } =
		useApiMutation("/social-media/accounts/facebook", "DELETE", {
			onSuccess: () => {
				toast({
					title: "Account Disconnected",
					description: "Facebook account has been disconnected successfully.",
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

		if (code && tab === "integrations" && state === "facebook") {
			console.log("Processing Facebook OAuth callback with code:", code);

			const cleanRedirectUri = redirectUri.split("&platform=facebook")[0];

			connectFacebook({
				params: {},
				body: {
					code,
					redirectUri: cleanRedirectUri,
				},
			});
		}
	}, [searchParams]);

	const handleFacebookLogin = () => {
		if (!redirectUri) {
			showErrorToast(new Error("Redirect URI is not set"));
			return;
		}

		const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
		if (!appId) {
			showErrorToast(new Error("Facebook App ID is not configured"));
			return;
		}

		const permissions = [
			"pages_manage_metadata",
			"pages_read_engagement",
			"pages_messaging",
			"pages_show_list",
			"pages_manage_engagement",
			"public_profile",
			"email",
		];

		const cleanRedirectUri =
			window.location.origin + "/settings?tab=integrations";

		const facebookAuthUrl = `https://www.facebook.com/v17.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(
			cleanRedirectUri
		)}&scope=${permissions.join(
			","
		)}&response_type=code&state=facebook&auth_type=rerequest`;

		console.log("Redirecting to Facebook auth:", facebookAuthUrl);

		window.location.href = facebookAuthUrl;
	};

	const isConnected = !!facebookConnection?.data;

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
							<Facebook
								className={cn(
									"h-5 w-5",
									isConnected ? "text-primary" : "text-muted-foreground"
								)}
							/>
						</div>
						<div>
							<CardTitle className="text-base">Facebook</CardTitle>
							<CardDescription className="mt-1">
								{isConnected
									? "Connect with your audience through Facebook Messenger"
									: "Connect your Facebook account to manage messages and comments"}
							</CardDescription>
						</div>
					</div>
					{isConnected && (
						<Badge
							variant={
								facebookConnection.data.isActive ? "default" : "secondary"
							}
							className={cn(
								"px-2.5 py-1 text-xs font-medium",
								facebookConnection.data.isActive
									? "bg-green-500/10 text-green-600 hover:bg-green-500/20"
									: "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20"
							)}
						>
							<span className="flex items-center gap-1.5">
								{facebookConnection.data.isActive ? (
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
								src={facebookConnection.data.profilePictureUrl}
								alt={facebookConnection.data.accountName}
								className="h-12 w-12 rounded-full border-2 border-primary/20"
							/>
							<div className="flex-grow min-w-0">
								<div className="flex items-center gap-2">
									<p className="font-medium text-sm">
										{facebookConnection.data.accountName}
									</p>
								</div>
								<p className="text-sm text-muted-foreground truncate">
									Account ID: {facebookConnection.data.accountId}
								</p>
								<div className="flex items-center gap-2 mt-1">
									<p className="text-xs text-muted-foreground">
										Connected on{" "}
										{new Date(
											facebookConnection.data.createdAt
										).toLocaleDateString()}
									</p>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-3 w-3 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent>
												<p className="text-xs">
													Your Facebook messages will sync automatically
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

						{facebookConnection.data.isActive ? (
							<Alert className="bg-blue-500/5 border-blue-500/20">
								<MessageSquare className="h-4 w-4 text-blue-500" />
								<AlertTitle className="text-sm font-medium">
									Facebook Messaging
								</AlertTitle>
								<AlertDescription className="text-xs">
									You can now receive and respond to messages from your Facebook
									business page directly from this platform.
								</AlertDescription>
							</Alert>
						) : (
							<Alert className="bg-amber-500/5 border-amber-500/20">
								<AlertCircle className="h-4 w-4 text-amber-500" />
								<AlertTitle className="text-sm font-medium">
									Connection Issue
								</AlertTitle>
								<AlertDescription className="text-xs">
									Your Facebook account needs to be reconnected. Facebook may
									have revoked permissions or your token has expired.
								</AlertDescription>
							</Alert>
						)}

						<div className="flex items-center justify-between">
							{facebookConnection.data.isActive ? (
								<Button
									size="sm"
									type="button"
									variant="outline"
									className="w-full text-destructive border-destructive/20 hover:bg-destructive/5"
									onClick={() => disconnectFacebook({ params: {}, body: {} })}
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
										onClick={handleFacebookLogin}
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
										onClick={() => disconnectFacebook({ params: {}, body: {} })}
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
						<Alert variant="default" className="bg-primary/5 border-primary/20">
							<AlertCircle className="h-4 w-4 text-primary" />
							<AlertTitle className="text-sm font-medium">
								Connect to Facebook
							</AlertTitle>
							<AlertDescription className="text-xs text-muted-foreground">
								Connecting your Facebook account allows you to manage messages
								and comments from your business page.
							</AlertDescription>
						</Alert>

						<div className="grid grid-cols-2 gap-3">
							<div className="p-3 bg-muted rounded-lg">
								<div className="flex items-center gap-2">
									<MessageSquare className="h-4 w-4 text-muted-foreground" />
									<p className="text-sm font-medium">Message Management</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Respond to customer messages directly from this platform
								</p>
							</div>
							<div className="p-3 bg-muted rounded-lg">
								<div className="flex items-center gap-2">
									<Share2 className="h-4 w-4 text-muted-foreground" />
									<p className="text-sm font-medium">Audience Engagement</p>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Track engagement and manage customer interactions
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
						onClick={handleFacebookLogin}
						size="sm"
						className="gap-2 bg-[#1877F2] hover:bg-[#0E65D0] text-white"
						disabled={connecting}
						loading={connecting}
					>
						{connecting ? (
							<>Connecting...</>
						) : (
							<>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width="20"
									height="20"
									viewBox="0 0 24 24"
									fill="white"
									className="h-4 w-4"
								>
									<path d="M9.19795 21.5H13.198V13.4901H16.8021L17.198 9.50977H13.198V7.5C13.198 6.94772 13.6457 6.5 14.198 6.5H17.198V2.5H14.198C11.4365 2.5 9.19795 4.73858 9.19795 7.5V9.50977H7.19795L6.80206 13.4901H9.19795V21.5Z" />
								</svg>
								Connect with Facebook
							</>
						)}
					</Button>
				)}
			</CardFooter>
		</Card>
	);
}
