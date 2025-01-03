import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { CheckIcon } from "@radix-ui/react-icons";
import { motion } from "framer-motion";
import Image from "next/image";

const features = [
	"Stock adjustments, order management, and transfers",
	"All sales data is synced with your inventory in real-time",
	"mobile app & make inventory adjustments without a PC",
];

const HighlightedFeature = () => {
	return (
		<section className="w-full mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
			<motion.div
				initial={{ opacity: 0, x: -50 }}
				whileInView={{ opacity: 1, x: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 0.6 }}
				className="w-full bg-primary rounded-3xl h-[400px] md:min-h-[600px] relative overflow-hidden"
			>
				<Image
					src="/images/feature-3.png"
					alt="feature"
					fill
					className="object-cover"
				/>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, x: 50 }}
				whileInView={{ opacity: 1, x: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 0.6 }}
				className="flex flex-col gap-8"
			>
				<div className="space-y-6">
					<motion.h2
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5 }}
						className="text-2xl md:text-4xl font-bold leading-tight"
					>
						A single platform to manage leads, engage with clients, and close
						deals
					</motion.h2>
					<motion.p
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.1 }}
						className="text-lg text-gray-600"
					>
						{siteConfig.name} is a one-stop-free CRM tool for businesses that
						are looking for complete control over their sales process - from
						lead acquisition to customer service.
					</motion.p>
				</div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5, delay: 0.2 }}
					className="space-y-4"
				>
					{features.map((feature, index) => (
						<motion.div
							key={index}
							initial={{ opacity: 0, x: -20 }}
							whileInView={{ opacity: 1, x: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
							className="flex items-center gap-3"
						>
							<motion.div
								initial={{ scale: 0 }}
								whileInView={{ scale: 1 }}
								viewport={{ once: true }}
								transition={{
									type: "spring",
									stiffness: 200,
									delay: 0.3 + index * 0.1,
								}}
								className="bg-orange-200 rounded-full p-1.5"
							>
								<CheckIcon className="w-4 h-4 text-orange-700" />
							</motion.div>
							<span className="text-gray-700">{feature}</span>
						</motion.div>
					))}
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5, delay: 0.6 }}
				>
					<Button className="w-fit">Get Started Free</Button>
				</motion.div>
			</motion.div>
		</section>
	);
};

export default HighlightedFeature;
