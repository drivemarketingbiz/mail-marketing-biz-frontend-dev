"use client";

import React from "react";
import {
	ArrowRightIcon,
	CheckCircledIcon,
	LightningBoltIcon,
} from "@radix-ui/react-icons";
import { useRouter } from "next/navigation";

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
	const router = useRouter();

	const handleCheckout = () => {
		router.push(`/checkout?priceId=pri_01jbytbbxyet41sj7as49m5yf9`);
	};

	return (
		<div className="w-full flex flex-col items-start gap-6">
			<div
				className={`flex flex-col items-start gap-4 p-5 border rounded-lg w-full min-h-[350px] ${
					popular ? "bg-primary text-white" : "bg-[#DEF4C6]"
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
					className={`px-4 py-2 rounded-full border w-full font-semibold mt-auto flex items-center justify-center gap-2 transition-all duration-300 ${
						popular
							? "bg-[#C3FF93] text-black hover:bg-white hover:text-primary"
							: "hover:bg-primary hover:text-white"
					}`}
					onClick={handleCheckout}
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
			"Essential email marketing tools for individuals and startups getting started with email collection and campaigns.",
		monthlyPrice: 49,
		yearlyPrice: 49 * 12,
		features: [
			"Collect 1000 Emails",
			"2000 Email Verifications",
			"5000 Email Sent Monthly",
			"2000 Contact List",
			"1 Domain Attach",
			"No Social Accounts Needed",
			"No Privacy Needed",
			"No charge for duplicates",
			"Export Contacts to CSV",
			"Email Editor",
			"Default Domains For Emails",
		],
	},
	{
		name: "Growth",
		description:
			"Expanded capabilities for growing businesses needing more email capacity and advanced features.",
		monthlyPrice: 99,
		yearlyPrice: 99 * 12,
		features: [
			"Collect 3000 Emails",
			"4000 Email Verifications",
			"15000 Email Sent Monthly",
			"6000 Contact List",
			"3 Domain Attach",
			"No Social Accounts Needed",
			"No Privacy Needed",
			"No charge for duplicates",
			"Export Contacts to CSV",
			"Email Editor",
			"Default Domains For Emails",
			"Premium Support",
			"API Access",
		],
		popular: true,
	},
	{
		name: "Business",
		description:
			"Comprehensive solution for established businesses with higher email volumes and multi-domain needs.",
		monthlyPrice: 299,
		yearlyPrice: 299 * 12,
		features: [
			"Collect 5000 Emails",
			"6000 Email Verifications",
			"5000 Email Sent Monthly",
			"2000 Contact List",
			"30 Domain Attach",
			"No Social Accounts Needed",
			"No Privacy Needed",
			"No charge for duplicates",
			"Export Contacts to CSV",
			"Email Editor",
			"Default Domains For Emails",
			"Premium Support",
			"API Access",
		],
	},
	{
		name: "Enterprise",
		description:
			"Full-featured solution for large organizations requiring maximum email capacity and complete platform access.",
		monthlyPrice: 499,
		yearlyPrice: 499 * 12,
		features: [
			"Collect 10000 Emails",
			"6000 Email Verifications",
			"5000 Email Sent Monthly",
			"5000 Contact List",
			"100 Domain Attach",
			"No Social Accounts Needed",
			"No Privacy Needed",
			"No charge for duplicates",
			"Export Contacts to CSV",
			"Email Editor",
			"Default Domains For Emails",
			"Premium Support",
			"API Access",
		],
	},
];
