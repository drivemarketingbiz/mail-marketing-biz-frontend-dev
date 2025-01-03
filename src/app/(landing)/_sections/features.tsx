import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { CheckIcon } from "@radix-ui/react-icons";
import { motion } from "framer-motion";
import Image from "next/image";

const features = [
	"100% flat fee: predictable costs, no per-user pricing",
	"Easy to migrate your data from anyother systems",
	"Integrated with all your favorite services and apps",
];

const Features = () => {
	return (
		<section
			className="w-full mx-auto px-4 grid lg:grid-cols-2 gap-20 md:gap-36 relative"
			id="features"
		>
			<motion.div
				initial={{ opacity: 0, x: -50 }}
				whileInView={{ opacity: 1, x: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 0.6 }}
				className="w-full bg-primary rounded-3xl h-[400px] md:min-h-[600px] relative overflow-hidden"
			>
				<Image
					src="/images/feature-1.png"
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
				className="flex flex-col justify-center gap-8"
			>
				<div className="space-y-6">
					<motion.h2
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5 }}
						className="text-2xl md:text-4xl font-bold leading-tight"
					>
						{siteConfig.name} helped to increase your sales & manage clients
						more efficiently process
					</motion.h2>
					<motion.p
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.1 }}
						className="text-lg text-gray-600"
					>
						{siteConfig.name} is an online workspace that features 35+ business
						tools, including the world&apos;s most powerful CRM that does
						everything - from capturing leads to creating invoices.
					</motion.p>
					<motion.p
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.2 }}
						className="text-lg text-gray-600"
					>
						With {siteConfig.name} CRM, you will be able to acquire leads
						effortlessly, manage all your contacts and transactions, automate
						your business processes, and simply close more deals.
					</motion.p>
				</div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5, delay: 0.3 }}
				>
					<Button className="w-fit">Get Started Free</Button>
				</motion.div>
			</motion.div>

			<div className="lg:col-span-2 grid lg:grid-cols-2 gap-20 items-center">
				<motion.div
					initial={{ opacity: 0, x: -50 }}
					whileInView={{ opacity: 1, x: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.6 }}
					className="space-y-6"
				>
					<motion.h2
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5 }}
						className="text-2xl md:text-4xl font-bold leading-tight"
					>
						What makes {siteConfig.name} better than 99% of other solutions in
						the present market?
					</motion.h2>
					<motion.p
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.1 }}
						className="text-lg text-gray-600"
					>
						Manage your leads and deals in a simple, intuitive drag-and-drop
						fashion - from the moment a lead has been added to your deal.
					</motion.p>
					<div className="space-y-4">
						{features.map((feature, index) => (
							<motion.div
								key={index}
								initial={{ opacity: 0, x: -20 }}
								whileInView={{ opacity: 1, x: 0 }}
								viewport={{ once: true }}
								transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
								className="flex items-center gap-3"
							>
								<div className="bg-orange-100 rounded-full p-1">
									<CheckIcon className="w-4 h-4 text-orange-500" />
								</div>
								<span className="text-lg">{feature}</span>
							</motion.div>
						))}
					</div>
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.4 }}
					>
						<Button className="w-fit">Get Started Free</Button>
					</motion.div>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, x: 50 }}
					whileInView={{ opacity: 1, x: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.6 }}
					className="w-full h-full bg-primary rounded-3xl min-h-[400px] md:min-h-[600px] relative overflow-hidden"
				>
					<Image
						src="/images/feature-2.png"
						alt="feature"
						fill
						className="object-cover"
					/>
				</motion.div>
			</div>
		</section>
	);
};

export default Features;
