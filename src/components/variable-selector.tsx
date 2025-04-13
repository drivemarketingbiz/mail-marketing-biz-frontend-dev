import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { PlusCircleIcon } from "lucide-react";

interface Variable {
	name: string;
	description: string;
	value: string;
}

const AVAILABLE_VARIABLES: Variable[] = [
	{
		name: "First Name",
		description: "Recipient's first name",
		value: "{{firstName}}",
	},
	{
		name: "Last Name",
		description: "Recipient's last name",
		value: "{{lastName}}",
	},
	{
		name: "Full Name",
		description: "Recipient's full name",
		value: "{{fullName}}",
	},
	{
		name: "Company",
		description: "Recipient's company name",
		value: "{{company}}",
	},
	{
		name: "Position",
		description: "Recipient's job title",
		value: "{{position}}",
	},
	{
		name: "Email",
		description: "Recipient's email address",
		value: "{{email}}",
	},
	{
		name: "Call Location",
		description: "Location where the call will take place",
		value: "{{call_location}}",
	},
	{
		name: "Event Time",
		description: "Time of the scheduled event",
		value: "{{event_time}}",
	},
	{
		name: "Event Date",
		description: "Date of the scheduled event",
		value: "{{event_date}}",
	},
	{
		name: "Reschedule Link",
		description: "Link to reschedule an appointment",
		value: "{{reschedule}}",
	},
];

interface VariableSelectorProps {
	onSelectVariable: (variable: string) => void;
}

export function VariableSelector({ onSelectVariable }: VariableSelectorProps) {
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="outline" size="sm" className="gap-2">
					<PlusCircleIcon className="h-4 w-4" />
					Insert Variable
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-64 p-2" align="start">
				<div className="space-y-2">
					{AVAILABLE_VARIABLES.map((variable) => (
						<button
							key={variable.value}
							onClick={() => onSelectVariable(variable.value)}
							className="w-full rounded-md p-2 text-left hover:bg-muted transition-colors"
						>
							<div className="font-medium">{variable.name}</div>
							<div className="text-sm text-muted-foreground">
								{variable.description}
							</div>
						</button>
					))}
				</div>
			</PopoverContent>
		</Popover>
	);
}
