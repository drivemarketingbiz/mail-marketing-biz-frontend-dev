import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CalendarDays, Clock } from "lucide-react";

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

		case "email":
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
							type="email"
							placeholder="email@example.com"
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
						<div className="p-6 border rounded-xl bg-muted/40 hover:bg-muted/60 transition-all duration-200">
							<div className="flex flex-col gap-4">
								<div className="flex items-start gap-4">
									<div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
										<CalendarDays className="h-5 w-5 text-primary" />
									</div>
									<div className="space-y-1 flex-1">
										<h4 className="font-medium">
											{element.calendarConfig?.bookingLink
												? "Schedule a Meeting"
												: "Configure booking link in properties"}
										</h4>
										<div className="flex items-center gap-4 text-sm text-muted-foreground">
											<div className="flex items-center gap-1.5">
												<Clock className="h-4 w-4" />
												<span>
													{element.calendarConfig?.duration || 30} min
												</span>
											</div>
											{element.calendarConfig?.bufferTime && (
												<div className="text-sm text-muted-foreground">
													({element.calendarConfig.bufferTime} min buffer)
												</div>
											)}
										</div>
									</div>
								</div>

								{element.calendarConfig?.description && (
									<p className="text-sm text-muted-foreground border-t pt-3">
										{element.calendarConfig.description}
									</p>
								)}
							</div>
						</div>
					</div>
				</div>
			);

		default:
			return null;
	}
}
