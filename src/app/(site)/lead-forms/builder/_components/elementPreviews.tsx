import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface ElementPreviewProps {
	element: {
		type: string;
		label: string;
		required: boolean;
		options?: string[];
	};
}

export function ElementPreview({ element }: ElementPreviewProps) {
	switch (element.type) {
		case "text":
			return (
				<div className="space-y-2">
					<Label>
						{element.label}
						{element.required && (
							<span className="text-destructive ml-1">*</span>
						)}
					</Label>
					<Input disabled placeholder="Text input" />
				</div>
			);

		case "multipleChoice":
			return (
				<div className="space-y-2">
					<Label>
						{element.label}
						{element.required && (
							<span className="text-destructive ml-1">*</span>
						)}
					</Label>
					<RadioGroup disabled>
						{element.options?.map((option, i) => (
							<div key={i} className="flex items-center space-x-2">
								<RadioGroupItem value={option} />
								<Label>{option}</Label>
							</div>
						))}
					</RadioGroup>
				</div>
			);

		case "phone":
			return (
				<div className="space-y-2">
					<Label>
						{element.label}
						{element.required && (
							<span className="text-destructive ml-1">*</span>
						)}
					</Label>
					<Input disabled type="tel" placeholder="Phone number" />
				</div>
			);

		case "calendar":
			return (
				<div className="space-y-2">
					<Label>
						{element.label}
						{element.required && (
							<span className="text-destructive ml-1">*</span>
						)}
					</Label>
					<Input disabled type="datetime-local" />
				</div>
			);

		default:
			return null;
	}
}
