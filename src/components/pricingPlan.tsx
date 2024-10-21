import React from "react";
import {
	ArrowRightIcon,
	CheckCircledIcon,
	LightningBoltIcon,
} from "@radix-ui/react-icons";

interface PricingPlanProps {
	name: string;
	description: string;
	price: number;
	features: string[];
	popular?: boolean;
	period: PlanPeriod;
}

const PricingPlan: React.FC<PricingPlanProps> = ({
	name,
	description,
	price,
	features,
	popular,
	period,
}) => {
	return (
		<div className="w-full flex flex-col items-start gap-6">
			<div
				className={`flex flex-col items-start gap-4 p-5 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)] rounded-xl w-full min-h-[350px] ${
					popular ? "bg-primary text-white" : ""
				}`}
			>
				<div className="w-10 h-10 rounded-md bg-[#C3FF93] flex items-center justify-center">
					<LightningBoltIcon className="text-black w-4 h-4" />
				</div>
				<p className="text-lg font-medium">{name}</p>
				<div className="flex items-center gap-2">
					<h1 className="text-5xl font-semibold">${price}</h1>
					<p className="text-lg font-medium">
						{period === "monthly" ? "per month" : "per year"}
					</p>
				</div>
				<p className="text-base">{description}</p>

				<button
					className={`px-4 py-2 rounded-full border w-full font-semibold mt-auto flex items-center justify-center gap-2 ${
						popular ? "bg-[#C3FF93] text-black" : ""
					}`}
				>
					Get Started <ArrowRightIcon />
				</button>
			</div>
			<div className="flex flex-col gap-3 w-full">
				<p className="text-lg font-semibold">{`What's`} included</p>

				<div className="flex flex-col gap-2 w-full">
					{features.map((feature, index) => (
						<p
							key={index}
							className="text-base font-medium flex items-center justify-start gap-2"
						>
							<CheckCircledIcon />
							{feature}
						</p>
					))}
				</div>
			</div>
		</div>
	);
};

export default PricingPlan;

export type PlanPeriod = "monthly" | "yearly";

export interface PricingPlan {
	name: string;
	description: string;
	monthlyPrice: number;
	yearlyPrice: number;
	features: string[];
	popular?: boolean;
}

export const pricingPlans: PricingPlan[] = [
	{
		name: "Basic",
		description:
			"Ideal for individuals or small teams who need reliable cloud storage and easy access.",
		monthlyPrice: 15,
		yearlyPrice: 150,
		features: [
			"Unlimited 5TB Storage",
			"File Syncing",
			"Secure Sharing",
			"Standard Support",
		],
	},
	{
		name: "Professional",
		description:
			"Perfect for growing businesses that require enhanced security and collaboration tools.",
		monthlyPrice: 30,
		yearlyPrice: 300,
		features: [
			"Unlimited 10TB Storage",
			"File Syncing",
			"Enhanced Security",
			"Priority Support",
			"Advanced Collaboration Tools",
		],
	},
	{
		name: "Professional",
		description:
			"Perfect for growing businesses that require enhanced security and collaboration tools.",
		monthlyPrice: 30,
		yearlyPrice: 300,
		features: [
			"Unlimited 10TB Storage",
			"File Syncing",
			"Enhanced Security",
			"Priority Support",
			"Advanced Collaboration Tools",
		],
	},
	{
		name: "Enterprise",
		description:
			"Best for large organizations needing extensive storage capabilities and dedicated support.",
		monthlyPrice: 60,
		yearlyPrice: 600,
		features: [
			"Unlimited 20TB+ Storage",
			"Advanced File Management",
			"Premium Security Features",
			"24/7 Support & Consultation",
			"Custom Integration Options",
		],
		popular: true,
	},
];
