import React, { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import {
	Facebook,
	CheckCircle,
	AlertCircle,
	ExternalLink,
	Building2,
	CreditCard,
	Loader2,
} from "lucide-react";
import { MetaAdsConnection } from "./technical-setup-types";

interface MetaAdsFormStepProps {
	formData: MetaAdsConnection;
	onMetaAdsChange: (
		field: keyof MetaAdsConnection,
		value: string | boolean
	) => void;
}

interface ConnectFacebookAdsRequest {
	code: string;
	redirectUri: string;
	businessName?: string;
}

interface FacebookAdsConnectionResponse {
	success: boolean;
	message: string;
	facebookAccountId: string;
	adAccountId: string;
	businessName: string;
	adAccounts: Array<{
		id: string;
		name: string;
		account_status: number;
		currency: string;
	}>;
}

interface DisconnectFacebookAdsResponse {
	success: boolean;
	message: string;
}

const MetaAdsFormStep: React.FC<MetaAdsFormStepProps> = ({
	formData,
	onMetaAdsChange,
}) => {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const oauthProcessedRef = useRef(false);

	// Connect Facebook Ads mutation
	const { mutate: connectFacebookAds, isPending: isConnecting } =
		useApiMutation<
			Response<FacebookAdsConnectionResponse>,
			ConnectFacebookAdsRequest
		>("/onboarding/connect-facebook-ads", "POST", {
			onSuccess: (response) => {
				const data = response.data;
				if (data.success) {
					onMetaAdsChange("isConnected", true);
					onMetaAdsChange("facebookAccountId", data.facebookAccountId);
					onMetaAdsChange("adAccountId", data.adAccountId);
					onMetaAdsChange("businessName", data.businessName);
					onMetaAdsChange("accessToken", "connected"); // Don't store actual token in frontend

					toast({
						title: "Successfully Connected!",
						description: `Connected to ${data.businessName} with ${data.adAccounts.length} ad account(s).`,
					});
				}
				// Clean up URL
				window.history.replaceState(
					{},
					document.title,
					window.location.pathname
				);
			},
			onError: (error) => {
				showErrorToast(error);
				// Clean up URL
				window.history.replaceState(
					{},
					document.title,
					window.location.pathname
				);
			},
		});

	// Disconnect Facebook Ads mutation
	const { mutate: disconnectFacebookAds, isPending: isDisconnecting } =
		useApiMutation<Response<DisconnectFacebookAdsResponse>, void>(
			"/onboarding/disconnect-facebook-ads",
			"DELETE",
			{
				onSuccess: (response) => {
					const data = response.data;
					if (data.success) {
						onMetaAdsChange("isConnected", false);
						onMetaAdsChange("facebookAccountId", "");
						onMetaAdsChange("adAccountId", "");
						onMetaAdsChange("accessToken", "");

						toast({
							title: "Disconnected",
							description: "Facebook Ads account has been disconnected.",
						});
					}
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	// Check for OAuth callback on component mount
	useEffect(() => {
		// Prevent processing OAuth callback multiple times
		if (oauthProcessedRef.current) {
			return;
		}

		const urlParams = new URLSearchParams(window.location.search);
		const code = urlParams.get("code");
		const state = urlParams.get("state");
		const error = urlParams.get("error");

		if (error) {
			oauthProcessedRef.current = true;
			toast({
				title: "Connection Failed",
				description: "Facebook connection was cancelled or failed.",
				variant: "destructive",
			});
			// Clean up URL
			window.history.replaceState({}, document.title, window.location.pathname);
			return;
		}

		if (code && state === "facebook_ads_onboarding") {
			oauthProcessedRef.current = true;
			connectFacebookAds({
				params: {},
				body: {
					code,
					redirectUri: window.location.origin + window.location.pathname,
					businessName: formData.businessName || undefined,
				},
			});
		}
	}, [connectFacebookAds, formData.businessName, toast]);

	const handleConnectFacebook = () => {
		const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
		if (!appId) {
			toast({
				title: "Configuration Error",
				description: "Facebook App ID is not configured.",
				variant: "destructive",
			});
			return;
		}

		// Reset the OAuth processed flag when user manually initiates connection
		oauthProcessedRef.current = false;

		const redirectUri = window.location.origin + window.location.pathname;
		const scope = "ads_management,ads_read,business_management,read_insights";
		const state = "facebook_ads_onboarding";

		const facebookAuthUrl =
			`https://www.facebook.com/v18.0/dialog/oauth?` +
			`client_id=${appId}&` +
			`redirect_uri=${encodeURIComponent(redirectUri)}&` +
			`scope=${scope}&` +
			`response_type=code&` +
			`state=${state}`;

		window.location.href = facebookAuthUrl;
	};

	const handleDisconnect = () => {
		disconnectFacebookAds({
			params: {},
			body: undefined,
		});
	};

	return (
		<div className="space-y-8 w-full max-w-2xl mx-auto">
			{/* Meta Ads Connection Section */}
			<div className="space-y-6">
				<div className="flex items-center gap-2">
					<Facebook className="w-5 h-5 text-primary" />
					<h3 className="text-lg font-semibold text-foreground">
						Meta Ads Connection
					</h3>
				</div>

				{!formData.isConnected ? (
					<>
						{/* Connection Prompt */}
						<div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6 text-center">
							<Facebook className="w-12 h-12 text-blue-600 mx-auto mb-4" />
							<h3 className="text-lg font-semibold text-foreground mb-2">
								Connect your Facebook Ads account
							</h3>
							<p className="text-muted-foreground text-sm mb-4 leading-relaxed">
								Link your Facebook Ads account to manage campaigns, track
								performance, and optimize your advertising spend all from one
								place.
							</p>
							<Button
								onClick={handleConnectFacebook}
								disabled={isConnecting}
								className="bg-blue-600 hover:bg-blue-700 text-white mx-auto"
							>
								{isConnecting ? (
									<>
										<Loader2 className="w-4 h-4 mr-2 animate-spin" />
										Connecting...
									</>
								) : (
									<>
										<ExternalLink className="w-4 h-4 mr-2" />
										Connect with Facebook
									</>
								)}
							</Button>
						</div>

						{/* Business Name Input */}
						<div className="space-y-3">
							<label className="text-sm font-medium text-foreground">
								Business Name (Optional)
							</label>
							<div className="relative">
								<Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
								<Input
									value={formData.businessName}
									onChange={(e) =>
										onMetaAdsChange("businessName", e.target.value)
									}
									placeholder="Enter your business name"
									className="w-full h-12 pl-10"
									disabled={isConnecting}
								/>
							</div>
							<p className="text-xs text-muted-foreground">
								This will help us match your Facebook Business Manager account
							</p>
						</div>

						{/* Information Box */}
						<div className="bg-muted/30 border border-primary/20 rounded-xl p-4">
							<div className="flex items-start gap-3">
								<AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
								<div className="space-y-2">
									<h4 className="text-sm font-semibold text-foreground">
										What you'll need
									</h4>
									<div className="text-xs text-muted-foreground space-y-1">
										<p>• Active Facebook Business Manager account</p>
										<p>• Facebook Ads account with appropriate permissions</p>
										<p>• Admin access to your ad accounts</p>
										<p>• Valid payment method attached to your ad account</p>
									</div>
								</div>
							</div>
						</div>
					</>
				) : (
					<>
						{/* Connected State */}
						<div className="bg-green-50 border border-green-200 rounded-xl p-4">
							<div className="flex items-center justify-between">
								<div className="flex items-start gap-3">
									<CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
									<div>
										<h4 className="text-sm font-semibold text-foreground mb-1">
											Successfully connected to Meta Ads
										</h4>
										<p className="text-xs text-muted-foreground">
											Your Facebook Ads account is now linked and ready to use
										</p>
									</div>
								</div>
								<Button
									onClick={handleDisconnect}
									disabled={isDisconnecting}
									variant="outline"
									size="sm"
									className="text-xs"
								>
									{isDisconnecting ? (
										<>
											<Loader2 className="w-3 h-3 mr-1 animate-spin" />
											Disconnecting...
										</>
									) : (
										"Disconnect"
									)}
								</Button>
							</div>
						</div>

						{/* Account Details */}
						<div className="space-y-4">
							<h4 className="text-sm font-medium text-foreground">
								Account Details
							</h4>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div className="bg-muted/30 rounded-lg p-3">
									<div className="flex items-center gap-2 mb-2">
										<Building2 className="w-4 h-4 text-muted-foreground" />
										<span className="text-xs font-medium text-muted-foreground">
											Business
										</span>
									</div>
									<p className="text-sm font-medium text-foreground">
										{formData.businessName || "My Business"}
									</p>
								</div>

								<div className="bg-muted/30 rounded-lg p-3">
									<div className="flex items-center gap-2 mb-2">
										<Facebook className="w-4 h-4 text-muted-foreground" />
										<span className="text-xs font-medium text-muted-foreground">
											Facebook ID
										</span>
									</div>
									<p className="text-sm font-medium text-foreground font-mono">
										{formData.facebookAccountId}
									</p>
								</div>

								<div className="bg-muted/30 rounded-lg p-3">
									<div className="flex items-center gap-2 mb-2">
										<CreditCard className="w-4 h-4 text-muted-foreground" />
										<span className="text-xs font-medium text-muted-foreground">
											Ad Account
										</span>
									</div>
									<p className="text-sm font-medium text-foreground font-mono">
										{formData.adAccountId}
									</p>
								</div>

								<div className="bg-muted/30 rounded-lg p-3">
									<div className="flex items-center gap-2 mb-2">
										<CheckCircle className="w-4 h-4 text-green-500" />
										<span className="text-xs font-medium text-muted-foreground">
											Status
										</span>
									</div>
									<p className="text-sm font-medium text-green-600">
										Active & Connected
									</p>
								</div>
							</div>
						</div>

						{/* Next Steps */}
						<div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
							<div className="flex items-start gap-3">
								<CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
								<div className="space-y-2">
									<h4 className="text-sm font-semibold text-foreground">
										Ready for Campaign Management
									</h4>
									<p className="text-xs text-muted-foreground">
										Your Facebook Ads account is now connected and ready for
										automated campaign management, performance tracking, and
										optimization.
									</p>
								</div>
							</div>
						</div>
					</>
				)}
			</div>
		</div>
	);
};

export default MetaAdsFormStep;
