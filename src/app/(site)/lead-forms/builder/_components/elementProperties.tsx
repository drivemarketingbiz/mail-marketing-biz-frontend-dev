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
		<div className="space-y-4">
			<div className="space-y-2">
				<Label>Field Label</Label>
				<Input
					value={element.label}
					onChange={(e) => onUpdate(element.id, { label: e.target.value })}
				/>
			</div>

			<div className="flex items-center justify-between">
				<Label>Required Field</Label>
				<Switch
					checked={element.required}
					onCheckedChange={(checked) =>
						onUpdate(element.id, { required: checked })
					}
				/>
			</div>

			{element.type === "multipleChoice" && (
				<div className="space-y-2">
					<Label>Options</Label>
					{element.options?.map((option: string, index: number) => (
						<div key={index} className="flex gap-2">
							<Input
								value={option}
								onChange={(e) => {
									const newOptions = [...element.options];
									newOptions[index] = e.target.value;
									onUpdate(element.id, { options: newOptions });
								}}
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
							>
								<Trash2 className="h-4 w-4" />
							</Button>
						</div>
					))}
					<Button
						variant="outline"
						size="sm"
						onClick={() => {
							const newOptions = [...(element.options || []), "New Option"];
							onUpdate(element.id, { options: newOptions });
						}}
					>
						Add Option
					</Button>
				</div>
			)}

			<Button
				variant="destructive"
				className="w-full"
				onClick={() => onDelete(element.id)}
			>
				Delete Element
			</Button>
		</div>
	);
}
