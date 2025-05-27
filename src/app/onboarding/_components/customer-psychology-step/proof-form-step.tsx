import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { ProofGuarantees, proofTypes } from "./customer-psychology-types";

interface ProofFormStepProps {
	formData: ProofGuarantees;
	onProofChange: (
		field: keyof ProofGuarantees,
		value: string | string[]
	) => void;
	onAddProof: (proof: string) => void;
	onRemoveProof: (proof: string) => void;
	onAddGuarantee: (guarantee: string) => void;
	onRemoveGuarantee: (guarantee: string) => void;
}

const ProofFormStep: React.FC<ProofFormStepProps> = ({
	formData,
	onProofChange,
	onAddProof,
	onRemoveProof,
	onAddGuarantee,
	onRemoveGuarantee,
}) => {
	const handleGuaranteeInputKeyPress = (
		e: React.KeyboardEvent<HTMLTextAreaElement>
	) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			const value = (e.target as HTMLTextAreaElement).value.trim();
			if (value && !formData.guarantees.includes(value)) {
				onAddGuarantee(value);
				(e.target as HTMLTextAreaElement).value = "";
			}
		}
	};

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			<div className="space-y-3">
				<label className="text-sm font-medium text-foreground">
					Types of Proof You Offer (Select all that apply)
				</label>

				{formData.selectedProofs.length > 0 && (
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.selectedProofs.map((proof) => (
							<Badge
								key={proof}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => onRemoveProof(proof)}
							>
								{proof}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				)}

				<div className="max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{proofTypes
							.filter((proof) => !formData.selectedProofs.includes(proof))
							.map((proof) => (
								<button
									key={proof}
									type="button"
									onClick={() => onAddProof(proof)}
									className="text-xs p-3 text-left border rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
								>
									{proof}
								</button>
							))}
					</div>
				</div>
			</div>

			<div className="space-y-3">
				<label className="text-sm font-medium text-foreground">
					Specific Guarantees You Offer
				</label>
				<p className="text-xs text-muted-foreground">
					Type each guarantee and press Enter to add it
				</p>

				{formData.guarantees.length > 0 && (
					<div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
						{formData.guarantees.map((guarantee, index) => (
							<Badge
								key={index}
								variant="secondary"
								className="text-xs px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
								onClick={() => onRemoveGuarantee(guarantee)}
							>
								{guarantee}
								<X className="w-3 h-3 ml-1" />
							</Badge>
						))}
					</div>
				)}

				<Textarea
					placeholder="e.g., '30-day money back guarantee', '100% satisfaction or your money back', etc. Press Enter to add each guarantee."
					onKeyPress={handleGuaranteeInputKeyPress}
					className="w-full text-base min-h-[80px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					How do you measure/prove success? *
				</label>
				<Textarea
					value={formData.successMetrics}
					onChange={(e) => onProofChange("successMetrics", e.target.value)}
					placeholder="Describe the specific results, metrics, or outcomes you track to prove your customers' success..."
					className="w-full text-base min-h-[120px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium text-foreground">
					Additional Details (Optional)
				</label>
				<Textarea
					value={formData.additionalDetails}
					onChange={(e) => onProofChange("additionalDetails", e.target.value)}
					placeholder="Any other social proof, testimonials, case studies, or trust-building elements you'd like to mention..."
					className="w-full text-base min-h-[100px] resize-none px-6 py-4 rounded-xl leading-relaxed border-primary/20 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
				/>
			</div>
		</div>
	);
};

export default ProofFormStep;
