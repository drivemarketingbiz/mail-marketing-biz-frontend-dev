import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Label } from "@/components/ui/label";

interface ElementPropertiesProps {
	element: any;
	onUpdate: (id: string, updates: Partial<any>) => void;
	onDelete: (id: string) => void;
}

export function ElementProperties({
	element,
	onUpdate,
	onDelete,
}: ElementPropertiesProps) {
	return (
		<div className="space-y-6">
			<div className="space-y-2">
				<Label className="text-sm font-medium">Field Label</Label>
				<Input
					value={element.label}
					onChange={(e) => onUpdate(element.id, { label: e.target.value })}
					className="bg-background transition-colors"
					placeholder="Enter field label"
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

			{element.type === "multipleChoice" && (
				<div className="space-y-4">
					<Label className="text-sm font-medium">Options</Label>
					<div className="space-y-3">
						{element.options?.map((option: string, index: number) => (
							<div key={index} className="group flex gap-2">
								<Input
									value={option}
									onChange={(e) => {
										const newOptions = [...element.options];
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
										const newOptions = element.options.filter(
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
								`Option ${element.options.length + 1}`,
							];
							onUpdate(element.id, { options: newOptions });
						}}
						className="w-full"
					>
						Add Option
					</Button>
				</div>
			)}

			<Button
				variant="ghost"
				className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
				onClick={() => onDelete(element.id)}
			>
				<Trash2 className="h-4 w-4 mr-2" />
				Delete Element
			</Button>
		</div>
	);
}
