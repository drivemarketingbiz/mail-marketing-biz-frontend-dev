import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2, ChevronLeft } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ElementType = {
	id: string;
	type: "text" | "multipleChoice" | "phone" | "calendar";
	label: string;
	required: boolean;
	placeholder?: string;
	options?: string[];
	calendarConfig?: {
		bookingLink?: string;
		duration?: number;
		bufferTime?: number;
		description?: string;
		availabilityWindow?: number;
	};
};

interface ElementPropertiesProps {
	element: ElementType;
	onUpdate: (id: string, updates: Partial<ElementType>) => void;
	onDelete: (id: string) => void;
	onBack: () => void;
}

export function ElementProperties({
	element,
	onUpdate,
	onDelete,
	onBack,
}: ElementPropertiesProps) {
	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between border-b -mt-4 -mx-4 p-4 bg-background sticky top-0">
				<div className="flex items-center gap-2">
					<Button
						variant="ghost"
						size="sm"
						onClick={onBack}
						className="h-8 px-2"
					>
						<ChevronLeft className="h-4 w-4" />
					</Button>
					<div>
						<h4 className="text-sm font-medium">Edit Element</h4>
						<p className="text-xs text-muted-foreground">{element.type}</p>
					</div>
				</div>
				<Button
					variant="ghost"
					size="sm"
					onClick={() => onDelete(element.id)}
					className="h-8 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
				>
					<Trash2 className="h-4 w-4" />
				</Button>
			</div>

			<div className="space-y-6 px-4">
				<div className="space-y-2">
					<Label className="text-sm font-medium">Field Label</Label>
					<Input
						value={element.label}
						onChange={(e) => onUpdate(element.id, { label: e.target.value })}
						className="bg-background transition-colors"
						placeholder="Enter field label"
					/>
				</div>

				<div className="space-y-2">
					<Label className="text-sm font-medium">Placeholder Text</Label>
					<Input
						value={element.placeholder || ""}
						onChange={(e) =>
							onUpdate(element.id, { placeholder: e.target.value })
						}
						className="bg-background transition-colors"
						placeholder="Enter placeholder text"
					/>
				</div>

				<div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
					<div className="space-y-0.5">
						<Label className="text-sm font-medium cursor-pointer">
							Required Field
						</Label>
						<p className="text-sm text-muted-foreground">
							Make this field mandatory
						</p>
					</div>
					<Switch
						checked={element.required}
						onCheckedChange={(checked) =>
							onUpdate(element.id, { required: checked })
						}
					/>
				</div>

				{element.type === "calendar" ? (
					<div className="space-y-4">
						<div className="space-y-2">
							<Label className="text-sm font-medium">Booking Link</Label>
							<Input
								value={element.calendarConfig?.bookingLink || ""}
								onChange={(e) =>
									onUpdate(element.id, {
										calendarConfig: {
											...element.calendarConfig,
											bookingLink: e.target.value,
										},
									})
								}
								className="bg-background transition-colors"
								placeholder="https://calendly.com/your-link"
							/>
							<p className="text-xs text-muted-foreground">
								Enter your Calendly, Google Calendar, or other booking link
							</p>
						</div>

						<div className="space-y-2">
							<Label className="text-sm font-medium">
								Meeting Duration (minutes)
							</Label>
							<Input
								type="number"
								min={15}
								step={15}
								value={element.calendarConfig?.duration || 30}
								onChange={(e) =>
									onUpdate(element.id, {
										calendarConfig: {
											...element.calendarConfig,
											duration: Number(e.target.value),
										},
									})
								}
								className="bg-background transition-colors"
								placeholder="30"
							/>
						</div>

						<div className="space-y-2">
							<Label className="text-sm font-medium">
								Buffer Time (minutes)
							</Label>
							<Input
								type="number"
								min={0}
								step={5}
								value={element.calendarConfig?.bufferTime || 0}
								onChange={(e) =>
									onUpdate(element.id, {
										calendarConfig: {
											...element.calendarConfig,
											bufferTime: Number(e.target.value),
										},
									})
								}
								className="bg-background transition-colors"
								placeholder="0"
							/>
							<p className="text-xs text-muted-foreground">
								Add buffer time between meetings
							</p>
						</div>

						<div className="space-y-2">
							<Label className="text-sm font-medium">Meeting Description</Label>
							<Textarea
								value={element.calendarConfig?.description || ""}
								onChange={(e) =>
									onUpdate(element.id, {
										calendarConfig: {
											...element.calendarConfig,
											description: e.target.value,
										},
									})
								}
								className="bg-background transition-colors min-h-[100px]"
								placeholder="Enter a description of the meeting"
							/>
						</div>

						<div className="space-y-2">
							<Label className="text-sm font-medium">
								Availability Window (days)
							</Label>
							<Input
								type="number"
								min={1}
								max={90}
								value={element.calendarConfig?.availabilityWindow || 30}
								onChange={(e) =>
									onUpdate(element.id, {
										calendarConfig: {
											...element.calendarConfig,
											availabilityWindow: Number(e.target.value),
										},
									})
								}
								className="bg-background transition-colors"
								placeholder="30"
							/>
							<p className="text-xs text-muted-foreground">
								How many days in advance can meetings be booked
							</p>
						</div>
					</div>
				) : null}

				{element.type === "multipleChoice" && (
					<div className="space-y-4">
						<Label className="text-sm font-medium">Options</Label>
						<div className="space-y-3">
							{element.options?.map((option: string, index: number) => (
								<div key={index} className="group flex gap-2">
									<Input
										value={option}
										onChange={(e) => {
											const newOptions = [...(element.options || [])];
											newOptions[index] = e.target.value;
											onUpdate(element.id, { options: newOptions });
										}}
										className="bg-background transition-colors"
										placeholder={`Option ${index + 1}`}
									/>
									<Button
										variant="ghost"
										size="icon"
										onClick={() => {
											const newOptions = (element.options || []).filter(
												(_: string, i: number) => i !== index
											);
											onUpdate(element.id, { options: newOptions });
										}}
										className="opacity-0 group-hover:opacity-100 transition-opacity"
									>
										<Trash2 className="h-4 w-4 text-destructive" />
									</Button>
								</div>
							))}
						</div>
						<Button
							variant="outline"
							size="sm"
							onClick={() => {
								const newOptions = [
									...(element.options || []),
									`Option ${(element.options || []).length + 1}`,
								];
								onUpdate(element.id, { options: newOptions });
							}}
							className="w-full"
						>
							Add Option
						</Button>
					</div>
				)}
			</div>
		</div>
	);
}
