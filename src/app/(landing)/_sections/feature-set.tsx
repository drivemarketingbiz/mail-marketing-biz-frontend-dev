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
		title: "CRM & lead management",
		description:
			"Generate, manage, and convert leads into customers, automatically",
	},
	{
		icon: RiProjectorLine,
		title: "Project management",
		description:
			"Automate workflows and monitor your sales team activity effectively",
	},
	{
		icon: RiShieldCheckLine,
		title: "Safe Online Services",
		description:
			"Online services to view company level information backed to the latest",
	},
	{
		icon: RiMegaphoneLine,
		title: "Online marketing",
		description:
			"Run marketing campaigns inside email marketing, ad targeting, & more",
	},
	{
		icon: RiSettings4Line,
		title: "Business automation",
		description:
			"Use our business process automation tools to streamline & save money",
	},
	{
		icon: RiPieChartLine,
		title: "Sales analytics",
		description:
			"Track your marketing costs and calculate ROI to see the bottom line results",
	},
];

const FeatureSet = () => {
	return (
		<section
			className="w-full mx-auto px-4 py-20 bg-primary md:rounded-3xl text-white relative"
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
					Amazing services to make
					<br />
					your business easier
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
						whileHover={{ y: -8 }}
						className="group p-6 rounded-2xl bg-gradient-to-br from-white/5 to-transparent backdrop-blur-sm border border-white/5 transition-all duration-300"
					>
						<div className="flex flex-col gap-4">
							<motion.div
								initial={{ scale: 0.8 }}
								animate={{ scale: 1 }}
								transition={{ duration: 0.3 }}
								className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300"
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
								className="text-gray-400"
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
					variant="outline"
					size="lg"
					className="text-white bg-orange-600 border-none"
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
