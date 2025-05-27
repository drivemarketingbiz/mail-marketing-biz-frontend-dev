import React from "react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import {
	ResultsTimeline,
	timeframeOptions,
	milestoneOptions,
} from "./business-foundation-types";

interface TimelineFormStepProps {
	formData: ResultsTimeline;
	onTimelineChange: (
		field: keyof ResultsTimeline,
		value: string | string[]
	) => void;
	onAddMilestone: (milestone: string) => void;
	onRemoveMilestone: (milestone: string) => void;
}

const TimelineFormStep: React.FC<TimelineFormStepProps> = ({
	formData,
	onTimelineChange,
	onAddMilestone,
	onRemoveMilestone,
}) => {
	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{/* Timeframe Selection */}
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Results Timeframe
				</label>
				<Select
					value={formData.timeframe}
					onValueChange={(value) => onTimelineChange("timeframe", value)}
				>
					<SelectTrigger className="w-full h-12">
						<SelectValue placeholder="Select when customers see results" />
					</SelectTrigger>
					<SelectContent>
						{timeframeOptions.map((timeframe) => (
							<SelectItem key={timeframe} value={timeframe}>
								{timeframe}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			{/* Selected Milestones */}
			{formData.milestones.length > 0 && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Selected Milestones ({formData.milestones.length})
					</label>
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.milestones.map((milestone) => (
							<Badge
								key={milestone}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => onRemoveMilestone(milestone)}
							>
								{milestone}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				</div>
			)}

			{/* Available Milestones */}
			<div className="space-y-3">
				<label className="text-sm font-medium text-foreground">
					Key Milestones (Select 2-4 that customers typically achieve)
				</label>
				<div className="max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
					<div className="grid grid-cols-1 gap-2">
						{milestoneOptions
							.filter((milestone) => !formData.milestones.includes(milestone))
							.map((milestone) => (
								<button
									key={milestone}
									type="button"
									onClick={() => onAddMilestone(milestone)}
									className="text-xs p-3 text-left border rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
									disabled={formData.milestones.length >= 4}
								>
									{milestone}
								</button>
							))}
					</div>
				</div>
			</div>

			{/* Additional Details */}
			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Timeline Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) =>
						onTimelineChange("additionalDetails", e.target.value)
					}
					placeholder="Describe any specific conditions, phases, or detailed timeline information..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default TimelineFormStep;
