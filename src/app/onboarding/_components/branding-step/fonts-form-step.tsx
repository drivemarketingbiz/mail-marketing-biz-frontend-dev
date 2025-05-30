import React from "react";
import { Type, Check } from "lucide-react";
import { BrandFonts, fontPairs } from "./branding-types";

interface FontsFormStepProps {
	formData: BrandFonts;
	onFontsChange: (field: keyof BrandFonts, value: string) => void;
}

const FontsFormStep: React.FC<FontsFormStepProps> = ({
	formData,
	onFontsChange,
}) => {
	const handleFontPairSelect = (fontPair: (typeof fontPairs)[0]) => {
		onFontsChange("selectedFontPair", fontPair.id);
		onFontsChange("headingFont", fontPair.heading);
		onFontsChange("bodyFont", fontPair.body);
	};

	return (
		<div className="space-y-6 w-full mx-auto">
			<div className="flex items-center gap-2">
				<Type className="w-4 h-4 text-primary" />
				<label className="text-sm font-medium text-foreground">
					Choose a font combination
				</label>
			</div>
			<div className="grid grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2">
				{fontPairs.map((fontPair) => (
					<div
						key={fontPair.id}
						className={`relative border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
							formData.selectedFontPair === fontPair.id
								? "border-primary bg-primary/5"
								: "border-border hover:border-primary/50 hover:bg-primary/5"
						}`}
						onClick={() => handleFontPairSelect(fontPair)}
					>
						<div className="flex items-start justify-between">
							<div className="flex-1">
								<div className="flex items-center gap-3 mb-2">
									<h3 className="text-sm font-semibold text-foreground">
										{fontPair.name}
									</h3>
									{formData.selectedFontPair === fontPair.id && (
										<Check className="w-4 h-4 text-primary" />
									)}
								</div>
								<div className="space-y-3">
									<div>
										<p className="text-xs text-muted-foreground mb-1">
											Heading Font: {fontPair.heading}
										</p>
										<h2
											className={`text-xl ${fontPair.preview.heading} text-foreground`}
										>
											Your Business Name
										</h2>
									</div>
									<div>
										<p className="text-xs text-muted-foreground mb-1">
											Body Font: {fontPair.body}
										</p>
										<p
											className={`text-sm ${fontPair.preview.body} text-muted-foreground leading-relaxed`}
										>
											This is how your body text will look. It should be easy to
											read and complement your heading font perfectly.
										</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				))}
			</div>

			{formData.headingFont && formData.bodyFont && (
				<div className="text-center space-y-2">
					<p className="text-sm text-muted-foreground">
						Selected fonts:{" "}
						<span className="font-medium">{formData.headingFont}</span> for
						headings,
						<span className="font-medium"> {formData.bodyFont}</span> for body
						text
					</p>
				</div>
			)}
		</div>
	);
};

export default FontsFormStep;
