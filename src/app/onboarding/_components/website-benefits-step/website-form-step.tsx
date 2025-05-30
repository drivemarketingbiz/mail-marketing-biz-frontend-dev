import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Globe, AlertCircle, AlertTriangle } from "lucide-react";
import { WebsiteInfo } from "./website-benefits-types";

interface WebsiteFormStepProps {
	formData: WebsiteInfo;
	onWebsiteChange: (field: keyof WebsiteInfo, value: string | boolean) => void;
}

const WebsiteFormStep: React.FC<WebsiteFormStepProps> = ({
	formData,
	onWebsiteChange,
}) => {
	// URL validation function
	const isValidUrl = (url: string): boolean => {
		if (!url.trim()) return false;

		try {
			// Add protocol if missing
			const urlToTest = url.startsWith("http") ? url : `https://${url}`;
			const urlObj = new URL(urlToTest);

			// Basic validation: must have a valid domain
			return urlObj.hostname.includes(".") && urlObj.hostname.length > 3;
		} catch {
			return false;
		}
	};

	const hasUrl = formData.websiteUrl.trim();
	const isUrlValid = hasUrl ? isValidUrl(formData.websiteUrl) : true;

	const handleNoWebsite = () => {
		onWebsiteChange("hasWebsite", false);
		onWebsiteChange("websiteUrl", "");
	};

	const handleUrlChange = (value: string) => {
		// Clean up common formatting issues
		let cleanedUrl = value.trim();

		// Remove common prefixes that users might accidentally include
		cleanedUrl = cleanedUrl.replace(/^(https?:\/\/)?(www\.)?/, "");

		// Remove trailing slash
		cleanedUrl = cleanedUrl.replace(/\/$/, "");

		onWebsiteChange("websiteUrl", cleanedUrl);
		if (cleanedUrl.trim()) {
			onWebsiteChange("hasWebsite", true);
		}
	};

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{formData.hasWebsite === false ? (
				<div className="space-y-4">
					<div className="bg-muted/30 border border-dashed border-primary/20 rounded-xl p-6 text-center">
						<AlertCircle className="w-8 h-8 text-primary mx-auto mb-3" />
						<h3 className="text-lg font-semibold text-foreground mb-2">
							No website? No problem!
						</h3>
						<p className="text-muted-foreground text-sm leading-relaxed">
							We'll help you create an effective online presence. Many
							successful businesses start without a website and build one as
							they grow.
						</p>
					</div>

					<Button
						variant="ghost"
						onClick={() => {
							onWebsiteChange("hasWebsite", true);
							onWebsiteChange("websiteUrl", "");
						}}
						className="w-full text-sm text-primary hover:text-primary/80"
					>
						Actually, I do have a website
					</Button>
				</div>
			) : formData.hasWebsite === true && formData.websiteUrl === "" ? (
				<div className="space-y-4">
					<div className="space-y-2">
						<div className="flex items-center gap-2 mb-4">
							<Globe className="w-5 h-5 text-primary" />
							<label className="text-sm font-medium text-foreground">
								Website URL
							</label>
						</div>
						<Input
							value={formData.websiteUrl}
							onChange={(e) => {
								handleUrlChange(e.target.value);
							}}
							placeholder="https://yourwebsite.com"
							className={`w-full text-center text-base h-14 px-6 rounded-xl focus:ring-2 focus:outline-none transition-all duration-200 ${
								!isUrlValid
									? "border-red-300 focus:border-red-400 focus:ring-red-100"
									: "border-primary/20 focus:border-primary/40 focus:ring-primary/10"
							}`}
							autoFocus
						/>
						{hasUrl && !isUrlValid && (
							<div className="flex items-center gap-2 text-red-600 text-sm mt-2">
								<AlertTriangle className="w-4 h-4" />
								<span>
									Please enter a valid website URL (e.g., yoursite.com or
									https://yoursite.com)
								</span>
							</div>
						)}
					</div>

					<div className="flex items-center justify-center">
						<div className="flex items-center gap-2 text-muted-foreground">
							<div className="h-px bg-border flex-1 w-20"></div>
							<span className="text-sm">or</span>
							<div className="h-px bg-border flex-1 w-20"></div>
						</div>
					</div>

					<Button
						variant="outline"
						onClick={handleNoWebsite}
						className="w-full h-12 text-base border-dashed border-primary/30 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200"
					>
						<AlertCircle className="w-4 h-4 mr-2" />I don't have a website yet
					</Button>
				</div>
			) : (
				<div className="space-y-4">
					<div className="space-y-2">
						<div className="flex items-center gap-2 mb-4">
							<Globe className="w-5 h-5 text-primary" />
							<label className="text-sm font-medium text-foreground">
								Website URL
							</label>
						</div>
						<Input
							value={formData.websiteUrl}
							onChange={(e) => {
								handleUrlChange(e.target.value);
							}}
							placeholder="https://yourwebsite.com"
							className={`w-full text-center text-base h-14 px-6 rounded-xl focus:ring-2 focus:outline-none transition-all duration-200 ${
								!isUrlValid
									? "border-red-300 focus:border-red-400 focus:ring-red-100"
									: "border-primary/20 focus:border-primary/40 focus:ring-primary/10"
							}`}
							autoFocus
						/>
						{hasUrl && !isUrlValid && (
							<div className="flex items-center gap-2 text-red-600 text-sm mt-2">
								<AlertTriangle className="w-4 h-4" />
								<span>
									Please enter a valid website URL (e.g., yoursite.com or
									https://yoursite.com)
								</span>
							</div>
						)}
					</div>

					<Button
						variant="ghost"
						onClick={handleNoWebsite}
						className="w-full text-sm text-muted-foreground hover:text-foreground"
					>
						Actually, I don't have a website yet
					</Button>
				</div>
			)}
		</div>
	);
};

export default WebsiteFormStep;
