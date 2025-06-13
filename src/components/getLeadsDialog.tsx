"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "./ui/button";
import { LightningBoltIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import Image from "next/image";

interface GetLeadsDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onNeverShowAgain?: () => void;
}

const GetLeadsDialog = ({
	open,
	onOpenChange,
	onNeverShowAgain,
}: GetLeadsDialogProps) => {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-3xl max-h-[95vh] overflow-y-auto p-12 space-y-4">
				<div className="flex flex-col gap-3">
					<h1 className="text-2xl font-bold leading-normal">
						End to end AI-powered marketing for service based companies,
						<span className="text-primary"> guaranteed to produce leads, </span>
						or your money back.
					</h1>
					<p className="text-lg text-muted-foreground">
						We grew our own service based MRR 2,074% in 14 months using this
						exact model to generate over 250 leads a month!
					</p>
				</div>

				<div className="w-full h-[350px] rounded-lg overflow-hidden relative">
					<Image
						src="/images/lead-dialog/chart.png"
						alt="Lead Dialog"
						fill
						className="object-contain"
					/>
				</div>

				<div className="flex flex-col items-center justify-center gap-3">
					<h2 className="text-lg">
						⚠️ We currently only serve 5 dedicated clients a month.
					</h2>
					<Link
						href="https://calendly.com/genesisaimarketing/marketing-launch-review?month=2025-06"
						target="_blank"
					>
						<Button variant="default" icon={<LightningBoltIcon />}>
							Yes I need leads fast
						</Button>
					</Link>
				</div>

				<div className="flex flex-col gap-4">
					<h1 className="text-2xl font-bold leading-normal">
						A proven full service model for scaling service-based businesses.
					</h1>
					<div className="flex flex-col items-start gap-4">
						{features.map((feature) => (
							<p key={feature.text} className="text-base">
								{feature.text}
							</p>
						))}
					</div>

					<div className="flex flex-col gap-4">
						{testimonials.map((testimonial) => (
							<div
								key={testimonial.image}
								className="flex flex-col gap-2 w-full h-full overflow-hidden border rounded-lg"
							>
								<Image
									src={testimonial.image}
									alt="Testimonial"
									width={1000}
									height={1000}
									className="w-full h-full object-contain"
								/>
							</div>
						))}
					</div>
				</div>

				{onNeverShowAgain && (
					<div className="pt-6 border-t">
						<div className="flex flex-col items-center gap-3">
							<p className="text-sm text-muted-foreground text-center">
								Not interested in our marketing services right now?
							</p>
							<Button
								variant="outline"
								onClick={onNeverShowAgain}
								className="w-full max-w-md text-muted-foreground hover:text-foreground border-muted-foreground/20 hover:border-muted-foreground/40"
							>
								Never show this again
							</Button>
						</div>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default GetLeadsDialog;

const features = [
	{
		text: "✅ Get qualified leads within 14 days of your funnel going live, or your money back.",
	},
	{
		text: "➡️ 5Designs general contracting recieved 32 SMS leads in their first 24 hours.",
	},
	{
		text: "✅ Use AI-powered retargeting to increase conversions by 147%.",
	},
	{
		text: "➡️ EBO clinics generated 80 high ticket SMS leads in their first 30 days.",
	},
	{
		text: "✅ Drive leads into instant SMS conversations that help you convert over 45% more.",
	},
	{
		text: "‍➡️ ReviewStacker's SAAS received 10 paid users in their first 7 days.",
	},
	{
		text: "✅ AI-powered lead nurturing saving you hours a day.",
	},
];

const testimonials = [
	{
		image: "/images/lead-dialog/1.png",
	},
	{
		image: "/images/lead-dialog/2.png",
	},
	{
		image: "/images/lead-dialog/3.png",
	},
];
