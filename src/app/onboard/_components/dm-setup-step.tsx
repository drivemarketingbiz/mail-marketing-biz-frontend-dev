"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle, MessageSquare, ArrowRight, Facebook } from "lucide-react";
import { FaInstagram } from "react-icons/fa";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useSearchParams } from "next/navigation";
import { Response } from "@/interfaces/response";
import { SimpleOnboardingSteps } from "@/enums";
import { cn } from "@/lib/utils";

interface DMSetupStepProps {
	onStepChange?: (step: string) => void;
}

interface SocialConnection {
	id: string;
	accountId: string;
	accountName: string;
	profilePictureUrl: string;
	isActive: boolean;
	createdAt: string;
}

const DMSetupStep: React.FC<DMSetupStepProps> = ({ onStepChange }) => {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const searchParams = useSearchParams();
	const [redirectUri, setRedirectUri] = useState("");

	useEffect(() => {
		setRedirectUri(window.location.origin + "/onboard");
	}, []);

	// Facebook connection queries
	const { data: facebookConnection, refetch: refetchFacebook } = useApiQuery<
		Response<SocialConnection>
	>(["facebook-account"], "/social-media/accounts/facebook");

	const { mutate: connectFacebook, isPending: connectingFacebook } =
		useApiMutation("/social-media/connect/facebook", "POST", {
			onSuccess: () => {
				refetchFacebook();
				// Clean up URL
				window.history.replaceState({}, document.title, "/onboard");
			},
			onError: (error) => {
				showErrorToast(error);
				// Clean up URL
				window.history.replaceState({}, document.title, "/onboard");
			},
		});

	// Instagram connection queries
	const { data: instagramConnection, refetch: refetchInstagram } = useApiQuery<
		Response<SocialConnection>
	>(["instagram-account"], "/social-media/accounts/instagram");

	const { mutate: connectInstagram, isPending: connectingInstagram } =
		useApiMutation("/social-media/connect/instagram", "POST", {
			onSuccess: () => {
				refetchInstagram();
				// Clean up URL
				window.history.replaceState({}, document.title, "/onboard");
			},
			onError: (error) => {
				showErrorToast(error);
				// Clean up URL
				window.history.replaceState({}, document.title, "/onboard");
			},
		});

	// Save DM setup mutation
	const { mutate: saveDMSetup, isPending: isSavingDMSetup } = useApiMutation<
		Response<any>,
		any
	>("/onboarding/simple-dm-setup", "PUT", {
		onSuccess: () => {
			onStepChange?.(SimpleOnboardingSteps.COMPLETE);
		},
		onError: (error) => {
			toast({
				variant: "destructive",
				title: "Save failed",
				description:
					error.response?.data?.meta?.errors?.[0] || "Please try again",
			});
		},
	});

	// Handle OAuth callbacks
	useEffect(() => {
		const code = searchParams.get("code");
		const state = searchParams.get("state");

		if (!redirectUri || !code) return;

		if (state === "facebook") {
			connectFacebook({
				params: {},
				body: {
					code,
					redirectUri,
				},
			});
		} else if (state === "instagram") {
			connectInstagram({
				params: {},
				body: {
					code,
					redirectUri,
				},
			});
		}
	}, [searchParams, redirectUri, connectFacebook, connectInstagram]);

	const handleFacebookConnect = () => {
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

		const facebookAuthUrl = `https://www.facebook.com/v17.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(
			redirectUri
		)}&scope=${permissions.join(
			","
		)}&response_type=code&state=facebook&auth_type=rerequest`;

		window.location.href = facebookAuthUrl;
	};

	const handleInstagramConnect = () => {
		const appId = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID;
		if (!appId) {
			showErrorToast(new Error("Instagram App ID is not configured"));
			return;
		}

		const permissions = [
			"instagram_business_basic",
			"instagram_business_content_publish",
			"instagram_business_manage_messages",
			"instagram_business_manage_comments",
		];

		const instagramAuthUrl = `https://www.instagram.com/oauth/authorize?client_id=${appId}&redirect_uri=${encodeURIComponent(
			redirectUri
		)}&scope=${permissions.join(",")}&response_type=code&state=instagram`;

		window.location.href = instagramAuthUrl;
	};

	const handleContinue = () => {
		const hasFacebook = !!facebookConnection?.data;
		const hasInstagram = !!instagramConnection?.data;

		saveDMSetup({
			params: {},
			body: {
				facebookConnected: hasFacebook,
				instagramConnected: hasInstagram,
			},
		});
	};

	const handleSkip = () => {
		onStepChange?.(SimpleOnboardingSteps.COMPLETE);
	};

	const hasFacebook = !!facebookConnection?.data;
	const hasInstagram = !!instagramConnection?.data;
	const hasAnyConnection = hasFacebook || hasInstagram;

	return (
		<div className="max-w-2xl mx-auto space-y-8">
			{/* Header */}
			<div className="text-center space-y-4">
				<h1 className="text-3xl font-bold text-foreground">
					Connect Social Media
				</h1>
				<p className="text-lg text-muted-foreground max-w-md mx-auto">
					Connect Facebook or Instagram to manage customer messages.
				</p>
			</div>

			{/* Social Media Connections */}
			<div className="space-y-4">
				{/* Facebook Card */}
				<Card
					className={cn(
						"border transition-all",
						hasFacebook
							? "border-blue-200 bg-blue-50/50"
							: "border-dashed border-gray-200"
					)}
				>
					<CardHeader>
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-3">
								<div className="bg-blue-100 p-2 rounded-lg">
									<Facebook className="h-5 w-5 text-blue-600" />
								</div>
								<div>
									<CardTitle className="text-lg">Facebook</CardTitle>
									<p className="text-sm text-muted-foreground">
										Manage Facebook Page messages
									</p>
								</div>
							</div>
							{hasFacebook && (
								<Badge
									variant="secondary"
									className="bg-green-100 text-green-800"
								>
									<CheckCircle className="h-3 w-3 mr-1" />
									Connected
								</Badge>
							)}
						</div>
					</CardHeader>
					{hasFacebook ? (
						<CardContent>
							<div className="bg-green-50 border border-green-200 rounded-lg p-3">
								<div className="flex items-center gap-2">
									<CheckCircle className="h-4 w-4 text-green-600" />
									<div className="text-sm">
										<span className="font-medium text-green-800">
											{facebookConnection?.data?.accountName ||
												"Facebook Account"}
										</span>
										<span className="text-green-700">
											{" "}
											is ready for messages
										</span>
									</div>
								</div>
							</div>
						</CardContent>
					) : (
						<CardFooter>
							<Button
								onClick={handleFacebookConnect}
								disabled={connectingFacebook}
								variant="outline"
								className="w-full"
							>
								{connectingFacebook ? "Connecting..." : "Connect Facebook"}
							</Button>
						</CardFooter>
					)}
				</Card>

				{/* Instagram Card */}
				<Card
					className={cn(
						"border transition-all",
						hasInstagram
							? "border-pink-200 bg-pink-50/50"
							: "border-dashed border-gray-200"
					)}
				>
					<CardHeader>
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-3">
								<div className="bg-pink-100 p-2 rounded-lg">
									<FaInstagram className="h-5 w-5 text-pink-600" />
								</div>
								<div>
									<CardTitle className="text-lg">Instagram</CardTitle>
									<p className="text-sm text-muted-foreground">
										Manage Instagram business messages
									</p>
								</div>
							</div>
							{hasInstagram && (
								<Badge
									variant="secondary"
									className="bg-green-100 text-green-800"
								>
									<CheckCircle className="h-3 w-3 mr-1" />
									Connected
								</Badge>
							)}
						</div>
					</CardHeader>
					{hasInstagram ? (
						<CardContent>
							<div className="bg-green-50 border border-green-200 rounded-lg p-3">
								<div className="flex items-center gap-2">
									<CheckCircle className="h-4 w-4 text-green-600" />
									<div className="text-sm">
										<span className="font-medium text-green-800">
											{instagramConnection?.data?.accountName ||
												"Instagram Account"}
										</span>
										<span className="text-green-700">
											{" "}
											is ready for messages
										</span>
									</div>
								</div>
							</div>
						</CardContent>
					) : (
						<CardFooter>
							<Button
								onClick={handleInstagramConnect}
								disabled={connectingInstagram}
								variant="outline"
								className="w-full"
							>
								{connectingInstagram ? "Connecting..." : "Connect Instagram"}
							</Button>
						</CardFooter>
					)}
				</Card>

				{/* Info Card */}
				{!hasAnyConnection && (
					<Card className="bg-blue-50 border-blue-200">
						<CardContent className="pt-6">
							<div className="flex items-start gap-3">
								<MessageSquare className="h-5 w-5 text-blue-600 mt-0.5" />
								<div>
									<p className="text-sm font-medium text-blue-800 mb-1">
										Optional but Recommended
									</p>
									<p className="text-sm text-blue-700">
										Connect social accounts to centralize customer messages and
										respond faster.
									</p>
								</div>
							</div>
						</CardContent>
					</Card>
				)}
			</div>

			{/* Action Buttons */}
			<div className="flex justify-between pt-4">
				<Button variant="ghost" onClick={handleSkip} disabled={isSavingDMSetup}>
					Skip for Now
				</Button>
				<Button
					onClick={handleContinue}
					disabled={isSavingDMSetup}
					className="gap-2"
					size="lg"
				>
					{isSavingDMSetup ? "Saving..." : "Continue"}
					<ArrowRight className="h-4 w-4" />
				</Button>
			</div>
		</div>
	);
};

export default DMSetupStep;
