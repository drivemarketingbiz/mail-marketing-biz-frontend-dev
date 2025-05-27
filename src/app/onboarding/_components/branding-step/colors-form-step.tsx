import React from "react";
import { Input } from "@/components/ui/input";
import { Palette, Check } from "lucide-react";
import { BrandColors, colorPalettes } from "./branding-types";

interface ColorsFormStepProps {
	formData: BrandColors;
	onColorsChange: (field: keyof BrandColors, value: string) => void;
}

const ColorsFormStep: React.FC<ColorsFormStepProps> = ({
	formData,
	onColorsChange,
}) => {
	const handlePaletteSelect = (palette: (typeof colorPalettes)[0]) => {
		onColorsChange("selectedColorPalette", palette.id);
		onColorsChange("primaryColor", palette.primary);
		onColorsChange("secondaryColor", palette.secondary);
		onColorsChange("accentColor", palette.accent);
	};

	const handleCustomColorChange = (field: keyof BrandColors, value: string) => {
		onColorsChange(field, value);
		if (field !== "selectedColorPalette") {
			onColorsChange("selectedColorPalette", "");
		}
	};

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{/* Color Palettes */}
			<div className="space-y-4">
				<div className="flex items-center gap-2">
					<Palette className="w-4 h-4 text-primary" />
					<label className="text-sm font-medium text-foreground">
						Choose a color palette
					</label>
				</div>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2">
					{colorPalettes.map((palette) => (
						<div
							key={palette.id}
							className={`relative border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
								formData.selectedColorPalette === palette.id
									? "border-primary bg-primary/5"
									: "border-border hover:border-primary/50 hover:bg-primary/5"
							}`}
							onClick={() => handlePaletteSelect(palette)}
						>
							<div className="flex items-center justify-between mb-3">
								<h3 className="text-sm font-semibold text-foreground">
									{palette.name}
								</h3>
								{formData.selectedColorPalette === palette.id && (
									<Check className="w-4 h-4 text-primary" />
								)}
							</div>
							<div className="flex gap-2">
								<div
									className="w-8 h-8 rounded-lg border border-white/20 shadow-sm"
									style={{ backgroundColor: palette.primary }}
									title="Primary Color"
								/>
								<div
									className="w-8 h-8 rounded-lg border border-white/20 shadow-sm"
									style={{ backgroundColor: palette.secondary }}
									title="Secondary Color"
								/>
								<div
									className="w-8 h-8 rounded-lg border border-white/20 shadow-sm"
									style={{ backgroundColor: palette.accent }}
									title="Accent Color"
								/>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Custom Colors */}
			<div className="space-y-4">
				<div className="flex items-center justify-center">
					<div className="flex items-center gap-2 text-muted-foreground">
						<div className="h-px bg-border flex-1 w-20"></div>
						<span className="text-sm">or customize your own</span>
						<div className="h-px bg-border flex-1 w-20"></div>
					</div>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
					<div className="space-y-2">
						<label className="text-sm font-medium text-foreground">
							Primary Color
						</label>
						<div className="flex items-center gap-2">
							<div
								className="w-10 h-10 rounded-lg border border-border shadow-sm flex-shrink-0"
								style={{ backgroundColor: formData.primaryColor || "#2563eb" }}
							/>
							<Input
								type="color"
								value={formData.primaryColor || "#2563eb"}
								onChange={(e) =>
									handleCustomColorChange("primaryColor", e.target.value)
								}
								className="opacity-0 absolute pointer-events-none"
							/>
							<Input
								type="text"
								value={formData.primaryColor || "#2563eb"}
								onChange={(e) =>
									handleCustomColorChange("primaryColor", e.target.value)
								}
								placeholder="#2563eb"
								className="flex-1 h-10 text-xs font-mono"
							/>
						</div>
					</div>

					<div className="space-y-2">
						<label className="text-sm font-medium text-foreground">
							Secondary Color
						</label>
						<div className="flex items-center gap-2">
							<div
								className="w-10 h-10 rounded-lg border border-border shadow-sm flex-shrink-0"
								style={{
									backgroundColor: formData.secondaryColor || "#64748b",
								}}
							/>
							<Input
								type="text"
								value={formData.secondaryColor || "#64748b"}
								onChange={(e) =>
									handleCustomColorChange("secondaryColor", e.target.value)
								}
								placeholder="#64748b"
								className="flex-1 h-10 text-xs font-mono"
							/>
						</div>
					</div>

					<div className="space-y-2">
						<label className="text-sm font-medium text-foreground">
							Accent Color
						</label>
						<div className="flex items-center gap-2">
							<div
								className="w-10 h-10 rounded-lg border border-border shadow-sm flex-shrink-0"
								style={{ backgroundColor: formData.accentColor || "#f59e0b" }}
							/>
							<Input
								type="text"
								value={formData.accentColor || "#f59e0b"}
								onChange={(e) =>
									handleCustomColorChange("accentColor", e.target.value)
								}
								placeholder="#f59e0b"
								className="flex-1 h-10 text-xs font-mono"
							/>
						</div>
					</div>
				</div>
			</div>

			{/* Color Preview */}
			{(formData.primaryColor ||
				formData.secondaryColor ||
				formData.accentColor) && (
				<div className="bg-muted/30 rounded-xl p-6 border border-primary/20">
					<h3 className="text-sm font-medium text-foreground mb-3">
						Color Preview
					</h3>
					<div className="bg-white rounded-lg p-6 border">
						<div
							className="h-16 rounded-lg mb-4 flex items-center justify-center text-white font-semibold"
							style={{ backgroundColor: formData.primaryColor || "#2563eb" }}
						>
							Primary Color
						</div>
						<div className="flex gap-3">
							<div
								className="flex-1 h-12 rounded-lg flex items-center justify-center text-white text-sm"
								style={{
									backgroundColor: formData.secondaryColor || "#64748b",
								}}
							>
								Secondary
							</div>
							<div
								className="flex-1 h-12 rounded-lg flex items-center justify-center text-white text-sm"
								style={{ backgroundColor: formData.accentColor || "#f59e0b" }}
							>
								Accent
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default ColorsFormStep;
