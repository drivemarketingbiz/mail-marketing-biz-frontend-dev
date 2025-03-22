"use client";

import Circle1, { Circle2 } from "@/components/gradients/circles";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
	RiCustomerService2Line,
	RiProjectorLine,
	RiShieldCheckLine,
	RiMegaphoneLine,
	RiSettings4Line,
	RiPieChartLine,
} from "react-icons/ri";

interface Service {
	icon: React.ElementType;
	title: string;
	description: string;
}

const services: Service[] = [
	{
		icon: RiCustomerService2Line,
		title: "Email Collection",
		description:
			"Collect thousands of targeted emails from LinkedIn & other platforms",
	},
	{
		icon: RiProjectorLine,
		title: "Email Verification",
		description: "Verify emails with 99% accuracy to ensure deliverability",
	},
	{
		icon: RiShieldCheckLine,
		title: "Safe & Compliant",
		description:
			"All data collection follows platform terms and privacy regulations",
	},
	{
		icon: RiMegaphoneLine,
		title: "Cold Outreach",
		description: "Run targeted outreach campaigns with automated follow-ups",
	},
	{
		icon: RiSettings4Line,
		title: "Campaign Automation",
		description: "Automate your outreach with smart sequences and scheduling",
	},
	{
		icon: RiPieChartLine,
		title: "Analytics & Tracking",
		description:
			"Track campaign performance with detailed analytics and insights",
	},
];

const FeatureSet = () => {
	return (
		<section
			className="w-full mx-auto px-4 py-20 bg-accent md:rounded-3xl text-primary relative"
			id="feature-set"
		>
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 0.5 }}
				className="text-center mb-16 space-y-4"
			>
				<h2 className="text-2xl md:text-4xl font-bold">
					Everything you need for successful
					<br />
					lead generation & outreach
				</h2>
			</motion.div>

			<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 w-2/3 mx-auto">
				{services.map((service, index) => (
					<motion.div
						key={index}
						initial={{ opacity: 0, y: 30 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{
							duration: 0.5,
							delay: index * 0.1, // Stagger the animations
						}}
						className="group p-6 rounded-2xl bg-gradient-to-br from-accent/50 to-transparent backdrop-blur-sm border border-white/5 transition-all duration-300"
					>
						<div className="flex flex-col gap-4">
							<motion.div
								initial={{ scale: 0.8 }}
								animate={{ scale: 1 }}
								transition={{ duration: 0.3 }}
								className="w-12 h-12 rounded-xl bg-foreground text-background flex items-center justify-center transition-colors duration-300"
							>
								<service.icon className="w-7 h-7" />
							</motion.div>
							<motion.h3
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ duration: 0.3, delay: 0.1 }}
								className="text-lg font-semibold"
							>
								{service.title}
							</motion.h3>
							<motion.p
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ duration: 0.3, delay: 0.2 }}
								className="text-accent-foreground"
							>
								{service.description}
							</motion.p>
						</div>
					</motion.div>
				))}
			</div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 0.5, delay: 0.3 }}
				className="flex justify-center mt-12"
			>
				<Button
					size="lg"
					className="bg-primary text-primary-foreground hover:bg-primary/90"
				>
					Explore All Services
				</Button>
			</motion.div>

			<motion.div
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 1, delay: 0.5 }}
			>
				<Circle1 className="absolute top-0 right-0 w-[200px] h-[200px] rounded-full" />
				<Circle2 className="absolute bottom-0 left-0 w-[200px] h-[200px] rounded-full" />
			</motion.div>
		</section>
	);
};

export default FeatureSet;
