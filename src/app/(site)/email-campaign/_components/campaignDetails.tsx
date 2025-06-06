import { Card } from "@/components/ui/card";
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { MdOutlineCampaign } from "react-icons/md";
import { UseFormReturn } from "react-hook-form";
import { z } from "zod";

interface CampaignDetailsProps {
	form: UseFormReturn<any>;
	emailConnections: any[] | undefined;
	isLoadingEmailConnections: boolean;
	campaignFormSchema: z.ZodType<any, any>;
	twilioNumber?: any;
}

export function CampaignDetails({
	form,
	emailConnections,
	isLoadingEmailConnections,
	campaignFormSchema,
	twilioNumber,
}: CampaignDetailsProps) {
	return (
		<Card className="p-6">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Campaign Details</h3>
					<p className="text-sm text-muted-foreground">
						Set up your campaign basics
					</p>
				</div>
				<div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
					<MdOutlineCampaign className="h-6 w-6 text-primary" />
				</div>
			</div>

			<div className="space-y-4">
				<FormField
					control={form.control}
					name="name"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Campaign Name</FormLabel>
							<FormControl>
								<Input placeholder="Enter campaign name" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="senderName"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Sender Name</FormLabel>
							<FormControl>
								<Input placeholder="Enter sender name" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>
		</Card>
	);
}
