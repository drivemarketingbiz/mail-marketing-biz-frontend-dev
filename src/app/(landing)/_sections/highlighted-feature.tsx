"use client";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { CheckIcon } from "@radix-ui/react-icons";
import { motion } from "framer-motion";
import Image from "next/image";

const features = [
	"Collect up to 50,000 emails per month from LinkedIn",
	"Advanced email verification with 99% accuracy",
	"Automated outreach campaigns with tracking",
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
						A complete platform for lead generation and outreach
					</motion.h2>
					<motion.p
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.1 }}
						className="text-lg text-muted-foreground"
					>
						{siteConfig.name} is an all-in-one solution for businesses looking
						to generate leads and connect with potential customers - from
						collecting verified emails to running successful outreach campaigns.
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
								className="bg-accent rounded-full p-1.5"
							>
								<CheckIcon className="w-4 h-4 text-accent-foreground" />
							</motion.div>
							<span className="text-foreground">{feature}</span>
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
