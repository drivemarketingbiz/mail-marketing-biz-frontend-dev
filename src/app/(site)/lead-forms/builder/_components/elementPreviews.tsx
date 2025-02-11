import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { FiCalendar } from "react-icons/fi";

interface ElementPreviewProps {
	element: {
		type: string;
		label: string;
		required: boolean;
		options?: string[];
		calendarConfig?: {
			bookingLink?: string;
			duration?: number;
			bufferTime?: number;
			description?: string;
			availabilityWindow?: number;
		};
	};
}

export function ElementPreview({ element }: ElementPreviewProps) {
	const previewStyles = {
		"--preview-accent": "var(--theme-primary, #3B82F6)",
		"--preview-accent-light": "var(--theme-secondary, #60A5FA)",
	} as React.CSSProperties;

	switch (element.type) {
		case "text":
			return (
				<div className="space-y-2" style={previewStyles}>
					<Label className="text-sm font-medium flex items-center gap-2">
						{element.label}
						{element.required && (
							<span className="text-destructive text-sm">*</span>
						)}
					</Label>
					<div className="relative">
						<Input
							disabled
							placeholder="Text input"
							className="bg-muted/40 border-muted transition-colors focus-visible:bg-background hover:border-[var(--preview-accent)] focus-visible:ring-[var(--preview-accent)]"
						/>
						<div className="absolute inset-0 pointer-events-none border border-dashed border-muted-foreground/20 rounded-md" />
					</div>
				</div>
			);

		case "multipleChoice":
			return (
				<div className="space-y-3" style={previewStyles}>
					<Label className="text-sm font-medium flex items-center gap-2">
						{element.label}
						{element.required && (
							<span className="text-destructive text-sm">*</span>
						)}
					</Label>
					<RadioGroup disabled className="space-y-2">
						{element.options?.map((option, i) => (
							<div
								key={i}
								className="flex items-center space-x-3 relative rounded-lg border border-muted bg-muted/40 p-3 transition-colors hover:bg-muted/60 hover:border-[var(--preview-accent)]"
							>
								<RadioGroupItem
									value={option}
									className="border-muted-foreground/50 text-[var(--preview-accent)] data-[state=checked]:bg-[var(--preview-accent)] data-[state=checked]:border-[var(--preview-accent)]"
								/>
								<Label className="text-sm cursor-pointer font-normal">
									{option}
								</Label>
							</div>
						))}
					</RadioGroup>
				</div>
			);

		case "phone":
			return (
				<div className="space-y-2">
					<Label className="text-sm font-medium flex items-center gap-2">
						{element.label}
						{element.required && (
							<span className="text-destructive text-sm">*</span>
						)}
					</Label>
					<div className="relative">
						<Input
							disabled
							type="tel"
							placeholder="(555) 000-0000"
							className="bg-muted/40 border-muted transition-colors focus-visible:bg-background"
						/>
						<div className="absolute inset-0 pointer-events-none border border-dashed border-muted-foreground/20 rounded-md" />
					</div>
				</div>
			);

		case "calendar":
			return (
				<div className="space-y-2">
					<Label className="text-sm font-medium flex items-center gap-2">
						{element.label}
						{element.required && (
							<span className="text-destructive text-sm">*</span>
						)}
					</Label>
					<div className="relative">
						<div className="p-4 border rounded-md bg-muted/40">
							<div className="flex items-center gap-2 text-sm text-muted-foreground">
								<FiCalendar className="h-4 w-4" />
								<span>
									{element.calendarConfig?.bookingLink ? (
										<>
											Schedule {element.calendarConfig.duration || 30} min
											meeting
										</>
									) : (
										"Configure booking link in properties"
									)}
								</span>
							</div>
							{element.calendarConfig?.description && (
								<p className="mt-2 text-sm text-muted-foreground">
									{element.calendarConfig.description}
								</p>
							)}
						</div>
						<div className="absolute inset-0 pointer-events-none border border-dashed border-muted-foreground/20 rounded-md" />
					</div>
				</div>
			);

		default:
			return null;
	}
}
