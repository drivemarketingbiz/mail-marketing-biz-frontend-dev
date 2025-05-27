import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Globe, AlertCircle } from "lucide-react";
import { WebsiteInfo } from "./website-benefits-types";

interface WebsiteFormStepProps {
	formData: WebsiteInfo;
	onWebsiteChange: (field: keyof WebsiteInfo, value: string | boolean) => void;
}

const WebsiteFormStep: React.FC<WebsiteFormStepProps> = ({
	formData,
	onWebsiteChange,
}) => {
	const handleNoWebsite = () => {
		onWebsiteChange("hasWebsite", false);
		onWebsiteChange("websiteUrl", "");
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
								onWebsiteChange("websiteUrl", e.target.value);
								if (e.target.value.trim()) {
									onWebsiteChange("hasWebsite", true);
								}
							}}
							placeholder="https://yourwebsite.com"
							className="w-full text-center text-base h-14 px-6 rounded-xl border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
							autoFocus
						/>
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
							onChange={(e) => onWebsiteChange("websiteUrl", e.target.value)}
							placeholder="https://yourwebsite.com"
							className="w-full text-center text-base h-14 px-6 rounded-xl border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
							autoFocus
						/>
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
