import React from "react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CustomerAction, actionPreferences } from "./customer-psychology-types";

interface ActionFormStepProps {
	formData: CustomerAction;
	onActionChange: (field: keyof CustomerAction, value: string) => void;
}

const ActionFormStep: React.FC<ActionFormStepProps> = ({
	formData,
	onActionChange,
}) => {
	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					What's your preferred customer action? *
				</label>
				<Select
					value={formData.preferredAction}
					onValueChange={(value) => onActionChange("preferredAction", value)}
				>
					<SelectTrigger className="w-full h-12">
						<SelectValue placeholder="Select your preferred action" />
					</SelectTrigger>
					<SelectContent>
						{actionPreferences.map((action) => (
							<SelectItem key={action} value={action}>
								{action}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Why do you prefer this approach? *
				</label>
				<Textarea
					value={formData.reasonForChoice}
					onChange={(e) => onActionChange("reasonForChoice", e.target.value)}
					placeholder="Explain why this approach works best for your business - does it allow for better qualification, higher conversion, easier scaling, etc..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					What happens after they take this action? *
				</label>
				<Textarea
					value={formData.followUpProcess}
					onChange={(e) => onActionChange("followUpProcess", e.target.value)}
					placeholder="Describe your follow-up process - do you send them information, book a call, provide access to something, etc..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) => onActionChange("additionalDetails", e.target.value)}
					placeholder="Any other details about your sales process, customer journey, or conversion strategy..."
					className="w-full text-base min-h-[100px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			<div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
				<h4 className="text-sm font-medium text-blue-900">💡 Pro Tips:</h4>
				<ul className="text-xs text-blue-800 space-y-1">
					<li>
						• Forms work well for lead generation and when you need to qualify
						prospects
					</li>
					<li>
						• Calls work better for high-ticket services and when personal
						connection is key
					</li>
					<li>
						• Consider offering multiple options to accommodate different
						customer preferences
					</li>
					<li>
						• The easier you make the first step, the more leads you'll
						typically get
					</li>
				</ul>
			</div>
		</div>
	);
};

export default ActionFormStep;
