import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Image, AlertCircle, X } from "lucide-react";
import { LogoInfo } from "./branding-types";

interface LogoFormStepProps {
	formData: LogoInfo;
	onLogoChange: (
		field: keyof LogoInfo,
		value: File | string | boolean | null
	) => void;
}

const LogoFormStep: React.FC<LogoFormStepProps> = ({
	formData,
	onLogoChange,
}) => {
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (file) {
			// Check file type
			if (!file.type.startsWith("image/")) {
				alert("Please select an image file");
				return;
			}

			// Check file size (max 5MB)
			if (file.size > 5 * 1024 * 1024) {
				alert("File size must be less than 5MB");
				return;
			}

			onLogoChange("logoFile", file);
			onLogoChange("logoUrl", URL.createObjectURL(file));
			onLogoChange("hasLogo", true);
		}
	};

	const handleUploadClick = () => {
		fileInputRef.current?.click();
	};

	const handleRemoveLogo = () => {
		if (formData.logoUrl && formData.logoUrl.startsWith("blob:")) {
			URL.revokeObjectURL(formData.logoUrl);
		}
		onLogoChange("logoFile", null);
		onLogoChange("logoUrl", "");
		onLogoChange("hasLogo", true);
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const handleNoLogo = () => {
		if (formData.logoUrl && formData.logoUrl.startsWith("blob:")) {
			URL.revokeObjectURL(formData.logoUrl);
		}
		onLogoChange("hasLogo", false);
		onLogoChange("logoFile", null);
		onLogoChange("logoUrl", "");
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{formData.hasLogo === false ? (
				<div className="space-y-4">
					<div className="bg-muted/30 border border-dashed border-primary/20 rounded-xl p-6 text-center">
						<Image className="w-8 h-8 text-primary mx-auto mb-3" />
						<h3 className="text-lg font-semibold text-foreground mb-2">
							No logo yet? That's okay!
						</h3>
						<p className="text-muted-foreground text-sm leading-relaxed">
							We can help you create a professional brand identity. Many
							successful businesses start with just great typography and colors.
						</p>
					</div>

					<Button
						variant="ghost"
						onClick={() => onLogoChange("hasLogo", true)}
						className="w-full text-sm text-primary hover:text-primary/80"
					>
						Actually, I do have a logo to upload
					</Button>
				</div>
			) : formData.logoUrl ? (
				<div className="space-y-4">
					<div className="bg-muted/10 border border-primary/20 rounded-xl p-6">
						<div className="flex items-center justify-between mb-4">
							<h3 className="text-sm font-medium text-foreground">Your Logo</h3>
							<Button
								variant="ghost"
								size="sm"
								onClick={handleRemoveLogo}
								className="h-auto p-1 hover:bg-destructive/20 text-destructive hover:text-destructive"
							>
								<X className="w-4 h-4" />
							</Button>
						</div>
						<div className="flex items-center justify-center bg-white rounded-lg p-6 border">
							<img
								src={formData.logoUrl}
								alt="Uploaded logo"
								className="max-w-full max-h-32 object-contain"
							/>
						</div>
						{formData.logoFile && (
							<div className="mt-3 text-xs text-muted-foreground text-center">
								{formData.logoFile.name} •{" "}
								{(formData.logoFile.size / 1024).toFixed(1)} KB
							</div>
						)}
					</div>

					<div className="flex gap-3">
						<Button
							variant="outline"
							onClick={handleUploadClick}
							className="flex-1"
						>
							<Upload className="w-4 h-4 mr-2" />
							Replace Logo
						</Button>
						<Button
							variant="ghost"
							onClick={handleNoLogo}
							className="text-sm text-muted-foreground hover:text-foreground"
						>
							Remove Logo
						</Button>
					</div>
				</div>
			) : (
				<div className="space-y-4">
					<div
						className="border-2 border-dashed border-primary/30 rounded-xl p-8 text-center hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 cursor-pointer"
						onClick={handleUploadClick}
					>
						<Upload className="w-12 h-12 text-primary mx-auto mb-4" />
						<h3 className="text-lg font-semibold text-foreground mb-2">
							Upload your logo
						</h3>
						<p className="text-muted-foreground text-sm mb-4">
							Drag and drop your logo here, or click to browse
						</p>
						<p className="text-xs text-muted-foreground">
							Supports PNG, JPG, SVG • Max 5MB
						</p>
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
						onClick={handleNoLogo}
						className="w-full h-12 text-base border-dashed border-primary/30 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200"
					>
						<AlertCircle className="w-4 h-4 mr-2" />I don't have a logo yet
					</Button>
				</div>
			)}

			<input
				ref={fileInputRef}
				type="file"
				accept="image/*"
				onChange={handleFileSelect}
				className="hidden"
			/>
		</div>
	);
};

export default LogoFormStep;
