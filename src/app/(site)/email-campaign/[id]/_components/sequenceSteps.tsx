"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";

interface SequenceStepsProps {
	campaignId: string;
}

interface Step {
	id: string;
	subject: string;
	waitDuration: number;
	smsEnabled?: boolean;
	smsMessages?: {
		id: string;
		body: string;
	}[];
}

interface SequenceData {
	steps: Step[];
}

const SequenceSteps = ({ campaignId }: SequenceStepsProps) => {
	const { data, isLoading } = useApiQuery<Response<SequenceData>>(
		["campaign-steps", campaignId],
		`/email-campaigns/${campaignId}/steps`
	);

	if (isLoading) {
		return (
			<Card className="p-6">
				<h3 className="text-lg font-semibold mb-4">Sequence Steps</h3>
				<div className="space-y-4 animate-pulse">
					<div className="h-24 bg-muted rounded"></div>
					<div className="h-24 bg-muted rounded"></div>
				</div>
			</Card>
		);
	}

	if (!data?.data?.steps || data.data.steps.length === 0) {
		return (
			<Card className="p-6">
				<h3 className="text-lg font-semibold mb-4">Sequence Steps</h3>
				<p className="text-muted-foreground">No sequence steps found</p>
			</Card>
		);
	}

	return (
		<Card className="p-6">
			<h3 className="text-lg font-semibold mb-4">Sequence Steps</h3>
			<div className="space-y-6">
				{data.data.steps.map((step, index) => (
					<div key={step.id} className="border rounded-lg p-4">
						<div className="flex items-center justify-between mb-4">
							<h4 className="font-medium">Step {index + 1}</h4>
							{step.smsEnabled && (
								<Badge variant="secondary">SMS Enabled</Badge>
							)}
						</div>

						<div className="space-y-4">
							<div>
								<p className="text-sm text-muted-foreground">Email Subject</p>
								<p className="font-medium">{step.subject}</p>
							</div>

							{step.smsEnabled &&
								step.smsMessages &&
								step.smsMessages.length > 0 && (
									<div>
										<p className="text-sm text-muted-foreground mb-2">
											SMS Messages
										</p>
										<div className="space-y-2">
											{step.smsMessages.map((message, messageIndex) => (
												<div
													key={message.id}
													className="bg-muted p-3 rounded-md"
												>
													<p className="text-sm text-muted-foreground mb-1">
														Message {messageIndex + 1}
													</p>
													<p className="font-medium">{message.body}</p>
												</div>
											))}
										</div>
									</div>
								)}

							<div>
								<p className="text-sm text-muted-foreground">Wait Duration</p>
								<p className="font-medium">{step.waitDuration} hours</p>
							</div>
						</div>
					</div>
				))}
			</div>
		</Card>
	);
};

export default SequenceSteps;
