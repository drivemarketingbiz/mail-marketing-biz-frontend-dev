"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import Navbar from "./navbar";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";
import { ArrowTopRightIcon, LightningBoltIcon } from "@radix-ui/react-icons";
import { motion } from "framer-motion";
import Image from "next/image";
import { siteConfig } from "@/config/site";

const Header = () => {
	return (
		<header className="w-full flex flex-col justify-between relative py-6 overflow-hidden">
			<motion.div
				initial={{ opacity: 0, scale: 0.95 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 1 }}
				className="absolute inset-0 bg-grid-black/[0.1] pointer-events-none"
			>
				<motion.div
					className="absolute inset-0"
					animate={{
						backgroundPosition: ["0px 0px", "100px 100px", "0px 0px"],
					}}
					transition={{
						duration: 20,
						ease: "linear",
						repeat: Infinity,
					}}
				/>
			</motion.div>

			<Navbar />
			<div className="flex-grow flex items-center justify-center flex-col gap-6 md:gap-10 relative pt-24 md:pt-32 z-10">
				<div className="flex items-center justify-center text-center flex-col gap-4 md:gap-8 max-w-6xl px-4">
					<motion.div
						initial={{ opacity: 0, y: -20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5 }}
					>
						<Link href="/#pricing">
							<div className="flex items-center gap-2 bg-background/80 backdrop-blur-lg px-4 py-2 rounded-full border border-primary/15 hover:scale-105 transition-all duration-200">
								<Sparkles className="h-3 w-3 text-primary" />
								<span className="text-sm font-medium text-primary">
									Get Lifetime Offer Now
								</span>
								<Badge variant="secondary" className="bg-primary/10">
									-67%
								</Badge>
							</div>
						</Link>
					</motion.div>

					<div className="relative">
						<h1 className="lg:text-7xl md:text-6xl sm:text-5xl text-4xl font-semibold capitalize flex flex-col items-center gap-4">
							<div className="relative">
								<motion.span
									initial={{ opacity: 0, x: -20 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ duration: 0.5 }}
									className="inline-block"
								>
									Get
								</motion.span>
								<motion.div
									className="inline-block mx-3 relative"
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.5, delay: 0.2 }}
								>
									<span className="text-primary">more</span>
									<motion.div
										className="absolute -right-4 -top-4 w-8 h-8 rounded-full bg-primary/20"
										animate={{
											y: [0, -8, 0],
											scale: [1, 1.1, 1],
											rotate: [0, 5, 0],
										}}
										transition={{
											duration: 4,
											repeat: Infinity,
											ease: "easeInOut",
										}}
									/>
								</motion.div>
								<motion.span
									initial={{ opacity: 0, x: 20 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ duration: 0.5, delay: 0.4 }}
									className="inline-block"
								>
									clients
								</motion.span>
							</div>

							<motion.div
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.5, delay: 0.6 }}
								className="relative"
							>
								<span className="bg-gradient-to-r from-primary via-primary/80 to-primary/50 bg-clip-text text-transparent">
									by scaling your outreach
								</span>
								<motion.div
									className="absolute -left-8 bottom-0 w-6 h-6 rounded-full bg-primary/20"
									animate={{
										x: [0, 8, 0],
										y: [0, -8, 0],
										scale: [1, 0.9, 1],
									}}
									transition={{
										duration: 3,
										repeat: Infinity,
										ease: "easeInOut",
									}}
								/>
								<motion.div
									className="absolute -right-6 top-0 w-4 h-4 rounded-full bg-primary/20"
									animate={{
										y: [0, 8, 0],
										scale: [1, 1.2, 1],
									}}
									transition={{
										duration: 2.5,
										repeat: Infinity,
										ease: "easeInOut",
									}}
								/>
							</motion.div>
						</h1>

						{/* Decorative elements */}
						<motion.div
							className="absolute -left-20 top-1/2 w-40 h-40 bg-gradient-to-r from-primary/20 to-primary/50 rounded-full blur-3xl opacity-20"
							animate={{
								scale: [1, 1.2, 1],
								rotate: [0, 180, 360],
							}}
							transition={{
								duration: 8,
								repeat: Infinity,
								ease: "linear",
							}}
						/>
						<motion.div
							className="absolute -right-20 top-1/2 w-40 h-40 bg-gradient-to-l from-primary/20 to-primary/50 rounded-full blur-3xl opacity-20"
							animate={{
								scale: [1.2, 1, 1.2],
								rotate: [360, 180, 0],
							}}
							transition={{
								duration: 8,
								repeat: Infinity,
								ease: "linear",
							}}
						/>
					</div>

					<motion.p
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, delay: 0.8 }}
						className="md:text-2xl sm:text-lg text-base font-normal max-w-3xl px-4 md:px-0"
					>
						Expand your client base with our verified lead generation tool. Send
						targeted emails, track your results, and grow your business.
					</motion.p>

					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, delay: 1 }}
						className="flex items-center justify-center gap-4"
					>
						<Link href={siteConfig.redirectUrl}>
							<Button icon={<LightningBoltIcon />}>Get Started</Button>
						</Link>
						<Button variant="outline" icon={<ArrowTopRightIcon />}>
							Learn More
						</Button>
					</motion.div>
				</div>

				<motion.div
					initial={{ opacity: 0, y: 40 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.8, delay: 1.2 }}
					className="max-w-[1440px] w-full h-[800px] rounded-3xl relative overflow-hidden border-4 border-primary/20"
				>
					<Image
						src="/images/dashboard.png"
						alt="Dashboard"
						fill
						className="object-cover object-top"
					/>
				</motion.div>
			</div>

			<motion.div
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 1, delay: 0.5 }}
				className="absolute pointer-events-none inset-0 flex items-center justify-center bg-background [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] -z-1"
			/>
		</header>
	);
};

export default Header;
