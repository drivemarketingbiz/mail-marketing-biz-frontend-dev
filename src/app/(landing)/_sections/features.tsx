"use client";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { CheckIcon } from "@radix-ui/react-icons";
import { motion } from "framer-motion";
import Image from "next/image";

const features = [
	"Collect unlimited emails from LinkedIn & other platforms",
	"Advanced email verification to ensure deliverability",
	"Powerful cold email outreach campaigns",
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
						{siteConfig.name} helps you generate and convert leads at scale
					</motion.h2>
					<motion.p
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.1 }}
						className="text-lg text-muted-foreground"
					>
						{siteConfig.name} is a powerful lead generation platform that helps
						you collect verified emails from LinkedIn and other platforms, then
						reach out to potential customers through automated campaigns.
					</motion.p>
					<motion.p
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.2 }}
						className="text-lg text-muted-foreground"
					>
						With {siteConfig.name}, you can collect thousands of targeted leads,
						verify their email addresses for deliverability, and run successful
						outreach campaigns to grow your business.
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
						What makes {siteConfig.name} the best solution for lead generation
						and outreach?
					</motion.h2>
					<motion.p
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.1 }}
						className="text-lg text-muted-foreground"
					>
						Generate high-quality leads and convert them into customers with our
						powerful suite of tools - from email collection to verification and
						outreach campaigns.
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
								<div className="bg-accent rounded-full p-1">
									<CheckIcon className="w-4 h-4 text-accent-foreground" />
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
