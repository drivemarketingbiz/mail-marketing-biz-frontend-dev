import { Metadata } from "next";
import Footer from "../_sections/footer";
import Navbar from "../_sections/navbar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CheckIcon } from "@radix-ui/react-icons";
import { MdDiamond, MdRocketLaunch, MdTimer } from "react-icons/md";
import { FaCrown } from "react-icons/fa";

export const metadata: Metadata = {
	title: "Lifetime Deals | MooseMail",
	description:
		"Get unlimited access to MooseMail's powerful lead generation tools with our exclusive lifetime deals. Perfect for businesses looking for long-term growth.",
	openGraph: {
		title: "Lifetime Deals | MooseMail",
		description:
			"Get unlimited access to MooseMail's powerful lead generation tools with our exclusive lifetime deals. Perfect for businesses looking for long-term growth.",
		images: ["/images/features/leadGeneration.png"],
	},
};

export default function LifetimeDeals() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative pt-6">
					<Navbar />

					{/* Hero Section with Background Pattern */}
					<div className="relative overflow-hidden">
						<div className="absolute inset-0 bg-[url('/images/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
						<div className="flex flex-col items-center justify-between gap-10 py-20 md:py-32 px-6 text-center relative">
							<Badge
								variant="secondary"
								className="text-base px-6 py-2 rounded-full bg-primary/10"
							>
								🔥 Limited Time Offer - Save Up To 67%
							</Badge>
							<div className="flex flex-col items-center space-y-6 max-w-4xl">
								<h1 className="text-4xl md:text-7xl font-bold text-primary">
									Lifetime Access to{" "}
									<span className="text-[#B1CF5F]">
										Premium Lead Generation
									</span>
								</h1>
								<p className="text-lg md:text-xl text-gray-600 max-w-2xl">
									Lock in unlimited access to MooseMail's powerful LinkedIn
									scraping tools. Pay once, benefit forever.
								</p>
								<div className="flex flex-col sm:flex-row gap-4 mt-8">
									<Link href="#pricing">
										<Button size="lg" className="min-w-[200px]">
											View Pricing
										</Button>
									</Link>
									<Link href="https://cal.com/mtaimoor/30min" target="_blank">
										<Button
											variant="outline"
											size="lg"
											className="min-w-[200px]"
										>
											Book a Demo
										</Button>
									</Link>
								</div>
							</div>
						</div>
					</div>

					{/* Timer Section */}
					<div className="bg-primary/5 py-10 px-6 text-center">
						<div className="flex items-center md:flex-row flex-col justify-center gap-4 max-w-2xl mx-auto">
							<MdTimer className="w-8 h-8 text-primary" />
							<p className="text-lg font-medium">
								This offer expires soon. Lock in your lifetime access today and
								save thousands.
							</p>
						</div>
					</div>

					{/* Pricing Plans */}
					<div
						id="pricing"
						className="py-20 px-6 bg-gradient-to-b from-white/70 to-[#EFFDE0]/30"
					>
						<h2 className="text-3xl md:text-5xl font-bold text-center text-primary mb-16">
							Choose Your Lifetime Plan
						</h2>
						<div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
							{lifetimePlans.map((plan, index) => (
								<div
									key={index}
									className={`flex flex-col p-8 rounded-xl border-2 transition-all duration-300 ${
										plan.id === "enterprise"
											? "border-primary/5 bg-primary/5"
											: "border-gray-200 bg-white"
									}`}
								>
									<div className="flex items-center gap-3 mb-6">
										{plan.icon}
										<h3 className="text-2xl font-bold text-primary">
											{plan.name}
										</h3>
										{plan.id === "enterprise" && (
											<Badge className="ml-auto" variant="secondary">
												Most Popular
											</Badge>
										)}
									</div>

									<div className="flex items-baseline gap-2 mb-2">
										<span className="text-5xl font-bold text-primary">
											${plan.price.once}
										</span>
										<span className="text-gray-600">one-time</span>
									</div>

									<div className="text-gray-600 mb-8">
										<span className="line-through">
											${plan.price.annual * 3}/3 years
										</span>
										<span className="ml-2 text-green-600 font-medium">
											Save ${plan.price.annual * 3 - plan.price.once}
										</span>
									</div>

									<div className="space-y-4 mb-8 flex-grow">
										{plan.features.map((feature, i) => (
											<div key={i} className="flex items-start gap-3">
												<CheckIcon className="h-5 w-5 text-green-500 mt-1" />
												<span className="text-gray-600">{feature}</span>
											</div>
										))}
									</div>

									<Link href="https://cal.com/mtaimoor/30min" target="_blank">
										<Button
											className={`w-full flex items-center justify-center gap-2 py-6 text-lg ${
												plan.id === "enterprise" ? "" : "variant-outline"
											}`}
										>
											I&apos;m Interested <ArrowRightIcon />
										</Button>
									</Link>
								</div>
							))}
						</div>
					</div>

					{/* Why Choose Lifetime */}
					<div className="py-20 px-6 bg-[#EFFDE0]">
						<h2 className="text-3xl md:text-5xl font-bold text-center text-primary mb-16">
							Why Choose a Lifetime Deal?
						</h2>
						<div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
							{benefits.map((benefit, index) => (
								<div
									key={index}
									className="bg-white/40 p-8 rounded-xl transition-all duration-300 border"
								>
									<div className="w-14 h-14 bg-[#DEF4C6] rounded-xl flex items-center justify-center mb-6">
										{benefit.icon}
									</div>
									<h3 className="text-xl font-bold text-primary mb-4">
										{benefit.title}
									</h3>
									<p className="text-gray-600 leading-relaxed">
										{benefit.description}
									</p>
								</div>
							))}
						</div>
					</div>

					{/* Final CTA Section */}
					<div className="py-20 px-6 bg-primary text-white text-center">
						<div className="max-w-3xl mx-auto space-y-8 flex items-center flex-col">
							<Badge variant="secondary" className="bg-white/10 text-white">
								Limited Time Offer
							</Badge>
							<h2 className="text-3xl md:text-5xl font-bold">
								Don't Miss This Opportunity
							</h2>
							<p className="text-xl text-white/80">
								Join thousands of businesses already using MooseMail to generate
								and convert leads. Lock in your lifetime access today.
							</p>
							<Link href="https://cal.com/mtaimoor/30min" target="_blank">
								<Button
									size="lg"
									className="bg-white text-primary hover:bg-white/90 px-8 py-6 text-lg"
								>
									Secure Your Lifetime Deal{" "}
									<ArrowRightIcon className="w-5 h-5 ml-2" />
								</Button>
							</Link>
						</div>
					</div>
				</div>
			</main>
			<Footer />
		</>
	);
}

const lifetimePlans = [
	{
		id: "growth",
		name: "Growth",
		icon: <MdRocketLaunch className="w-6 h-6 text-primary" />,
		price: {
			once: 1999,
			annual: 1499,
		},
		features: [
			"20,000 LinkedIn profiles/month",
			"Email verification included",
			"Export to CSV",
			"API access",
			"Premium support",
			"All future updates",
		],
	},
	{
		id: "enterprise",
		name: "Enterprise",
		icon: <FaCrown className="w-6 h-6 text-primary" />,
		price: {
			once: 3999,
			annual: 2499,
		},
		features: [
			"50,000 LinkedIn profiles/month",
			"Priority email verification",
			"Advanced export options",
			"Priority API access",
			"24/7 Premium support",
			"All future updates",
		],
	},
];

const benefits = [
	{
		title: "One-Time Payment",
		description:
			"Pay once and enjoy unlimited access to our platform forever. No more monthly bills.",
		icon: <MdDiamond className="w-6 h-6 text-primary" />,
	},
	{
		title: "Future-Proof",
		description:
			"Lock in your access now and receive all future updates and improvements at no extra cost.",
		icon: <MdRocketLaunch className="w-6 h-6 text-primary" />,
	},
	{
		title: "ROI Focused",
		description:
			"Generate more leads and grow your business with a solution that pays for itself.",
		icon: <FaCrown className="w-6 h-6 text-primary" />,
	},
];
