import React, { useState } from "react";
import { Switch } from "@/components/ui/switch";
import PricingPlan, {
	PlanPeriod,
	pricingPlans,
} from "@/components/pricingPlan";

const Pricing: React.FC = () => {
	const [activeTab, setActiveTab] = useState<PlanPeriod>("monthly");

	return (
		<div className="w-full flex flex-col gap-8 md:gap-14 items-center justify-center p-4 sm:p-8" id="pricing">
			<div className="flex flex-col items-start md:items-center justify-start md:justify-center md:gap-5 gap-3 max-w-2xl md:text-center text-left text-primary">
				<h2 className="md:text-5xl text-2xl font-bold">
					Pricing that scales with you
				</h2>
				<p className="md:text-lg text-base text-gray-600 font-medium">
					Our plans are designed to meet the requirements of both beginners and
					professionals. Get the right plan that suits you.
				</p>

				<div className="flex items-center justify-center gap-4 mt-4 md:mt-6">
					<Switch
						checked={activeTab === "yearly"}
						onCheckedChange={(e) => {
							setActiveTab(e ? "yearly" : "monthly");
						}}
					/>
					<p className="text-base font-medium">Annually</p>

					<div className="bg-[#DEF4C6] px-2 py-1 rounded-md">
						<p className="text-base font-medium">Save 10% on annual billing</p>
					</div>
				</div>
			</div>
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full">
				{pricingPlans.map((plan) => (
					<PricingPlan
						key={plan.name}
						{...plan}
						price={
							activeTab === "monthly" ? plan.monthlyPrice : plan.yearlyPrice
						}
						period={activeTab}
					/>
				))}
			</div>
		</div>
	);
};

export default Pricing;
