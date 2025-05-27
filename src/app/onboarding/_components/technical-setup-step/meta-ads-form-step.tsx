import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Facebook,
	CheckCircle,
	AlertCircle,
	ExternalLink,
	Building2,
	CreditCard,
} from "lucide-react";
import { MetaAdsConnection } from "./technical-setup-types";

interface MetaAdsFormStepProps {
	formData: MetaAdsConnection;
	onMetaAdsChange: (
		field: keyof MetaAdsConnection,
		value: string | boolean
	) => void;
}

const MetaAdsFormStep: React.FC<MetaAdsFormStepProps> = ({
	formData,
	onMetaAdsChange,
}) => {
	const handleConnectFacebook = () => {
		// In a real app, this would open Facebook OAuth flow
		console.log("Connecting to Facebook Ads...");
		// Simulate connection success
		setTimeout(() => {
			onMetaAdsChange("isConnected", true);
			onMetaAdsChange("facebookAccountId", "123456789012345");
			onMetaAdsChange("adAccountId", "act_987654321098765");
			onMetaAdsChange("accessToken", "EAABxxxxxxxxxxxxxxxx");
			if (!formData.businessName) {
				onMetaAdsChange("businessName", "My Business");
			}
		}, 2000);
	};

	const handleDisconnect = () => {
		onMetaAdsChange("isConnected", false);
		onMetaAdsChange("facebookAccountId", "");
		onMetaAdsChange("adAccountId", "");
		onMetaAdsChange("accessToken", "");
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
								className="bg-blue-600 hover:bg-blue-700 text-white mx-auto"
							>
								<ExternalLink className="w-4 h-4 mr-2" />
								Connect with Facebook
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
									variant="outline"
									size="sm"
									className="text-xs"
								>
									Disconnect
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

						{/* Capabilities */}
						<div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
							<h4 className="text-sm font-medium text-foreground mb-3">
								What you can do now
							</h4>
							<div className="space-y-2">
								<div className="flex items-center gap-2 text-sm">
									<CheckCircle className="w-4 h-4 text-green-500" />
									<span className="text-muted-foreground">
										Create and manage ad campaigns
									</span>
								</div>
								<div className="flex items-center gap-2 text-sm">
									<CheckCircle className="w-4 h-4 text-green-500" />
									<span className="text-muted-foreground">
										Track performance and analytics
									</span>
								</div>
								<div className="flex items-center gap-2 text-sm">
									<CheckCircle className="w-4 h-4 text-green-500" />
									<span className="text-muted-foreground">
										Optimize ad spend and targeting
									</span>
								</div>
								<div className="flex items-center gap-2 text-sm">
									<CheckCircle className="w-4 h-4 text-green-500" />
									<span className="text-muted-foreground">
										Access audience insights
									</span>
								</div>
							</div>
						</div>
					</>
				)}
			</div>

			{/* Update Business Name (when connected) */}
			{formData.isConnected && (
				<div className="space-y-3">
					<label className="text-sm font-medium text-foreground">
						Business Name
					</label>
					<div className="relative">
						<Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
						<Input
							value={formData.businessName}
							onChange={(e) => onMetaAdsChange("businessName", e.target.value)}
							placeholder="Enter your business name"
							className="w-full h-12 pl-10"
						/>
					</div>
				</div>
			)}
		</div>
	);
};

export default MetaAdsFormStep;
