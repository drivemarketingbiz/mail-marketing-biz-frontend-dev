import { Metadata } from "next";
import Footer from "../_sections/footer";
import Navbar from "../_sections/navbar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CheckIcon } from "@radix-ui/react-icons";
import { MdDiamond, MdRocketLaunch, MdTimer, MdVerified } from "react-icons/md";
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

					{/* Value Comparison Section */}
					<div className="py-20 px-6 bg-white">
						<div className="max-w-6xl mx-auto space-y-12">
							<h2 className="text-3xl md:text-5xl font-bold text-center text-primary mb-16">
								Lifetime vs Subscription
							</h2>

							<div className="grid lg:grid-cols-2 gap-8">
								<div className="relative">
									<div className="absolute -top-4 right-4">
										<Badge
											variant="destructive"
											className="bg-red-100 text-red-700 border-red-200"
										>
											3 Year Cost
										</Badge>
									</div>
									<div className="border-2 border-gray-200 rounded-xl p-8 h-full">
										<h3 className="text-2xl font-bold text-gray-900 mb-6">
											Monthly Subscription
										</h3>
										<div className="space-y-6">
											<div className="flex justify-between items-center border-b border-gray-100 pb-4">
												<span className="text-gray-600">Growth Plan</span>
												<span className="font-semibold">$1,499/year</span>
											</div>
											<div className="flex justify-between items-center border-b border-gray-100 pb-4">
												<span className="text-gray-600">3 Year Total</span>
												<span className="font-bold text-2xl text-red-600">
													$4,497
												</span>
											</div>
											<div className="space-y-3">
												<p className="text-gray-600 flex items-center gap-2">
													<span className="text-red-500">✕</span> Recurring
													annual payments
												</p>
												<p className="text-gray-600 flex items-center gap-2">
													<span className="text-red-500">✕</span> Price may
													increase
												</p>
												<p className="text-gray-600 flex items-center gap-2">
													<span className="text-red-500">✕</span> Limited
													feature access
												</p>
											</div>
										</div>
									</div>
								</div>

								<div className="relative">
									<div className="absolute -top-4 right-4">
										<Badge className="bg-green-100 text-green-700 border-green-200">
											One-Time Payment
										</Badge>
									</div>
									<div className="border-2 border-gray-200 rounded-xl p-8 bg-primary/5 h-full">
										<h3 className="text-2xl font-bold text-primary mb-6">
											Lifetime Deal
										</h3>
										<div className="space-y-6">
											<div className="flex justify-between items-center border-b border-primary/10 pb-4">
												<span className="text-gray-600">Growth Plan</span>
												<span className="font-semibold">$1,999 once</span>
											</div>
											<div className="flex justify-between items-center border-b border-primary/10 pb-4">
												<span className="text-gray-600">
													Total Cost Forever
												</span>
												<span className="font-bold text-2xl text-green-600">
													$1,999
												</span>
											</div>
											<div className="space-y-3">
												<p className="text-gray-600 flex items-center gap-2">
													<span className="text-green-500">✓</span> One-time
													payment
												</p>
												<p className="text-gray-600 flex items-center gap-2">
													<span className="text-green-500">✓</span> Price locked
													forever
												</p>
												<p className="text-gray-600 flex items-center gap-2">
													<span className="text-green-500">✓</span> All future
													features included
												</p>
												<p className="text-gray-600 flex items-center gap-2">
													<span className="text-green-500">✓</span> Save $2,498
													in 3 years
												</p>
											</div>
										</div>
									</div>
								</div>
							</div>

							<div className="text-center">
								<p className="text-gray-500 text-sm">
									*Calculations based on current annual pricing. Subscription
									prices may increase over time.
								</p>
							</div>
						</div>
					</div>

					{/* Social Proof Section */}
					<div className="py-20 px-6">
						<div className="max-w-6xl mx-auto space-y-12">
							<h2 className="text-3xl md:text-5xl font-bold text-center text-primary mb-16">
								Trusted by Growth-Focused Companies
							</h2>

							<div className="grid md:grid-cols-2 gap-8">
								{testimonials.map((testimonial, index) => (
									<div key={index} className="bg-white p-8 rounded-xl border">
										<div className="flex flex-col gap-6">
											<p className="text-gray-600 italic">
												"{testimonial.quote}"
											</p>
											<div className="flex items-center gap-4">
												<div className="flex-1">
													<p className="font-semibold text-primary">
														{testimonial.name}
													</p>
													<p className="text-sm text-gray-500">
														{testimonial.title}
													</p>
												</div>
												<div className="flex space-x-2">
													{[...Array(5)].map((_, i) => (
														<div key={i} className="w-4 h-4 text-yellow-400">
															⭐
														</div>
													))}
												</div>
											</div>
										</div>
									</div>
								))}
							</div>
						</div>
					</div>

					{/* FAQ Section */}
					<div className="py-20 px-6 bg-white">
						<div className="max-w-4xl mx-auto space-y-12">
							<h2 className="text-3xl md:text-5xl font-bold text-center text-primary mb-16">
								Frequently Asked Questions
							</h2>

							<div className="space-y-6">
								{faqs.map((faq, index) => (
									<div key={index} className="border-b border-gray-200 pb-6">
										<h3 className="text-xl font-semibold text-primary mb-3">
											{faq.question}
										</h3>
										<p className="text-gray-600">{faq.answer}</p>
									</div>
								))}
							</div>
						</div>
					</div>

					{/* Guarantee Section */}
					<div className="py-20 px-6 bg-[#EFFDE0]">
						<div className="max-w-4xl mx-auto text-center space-y-8">
							<div className="w-20 h-20 bg-white rounded-full mx-auto flex items-center justify-center">
								<MdVerified className="w-10 h-10 text-primary" />
							</div>
							<h2 className="text-3xl md:text-5xl font-bold text-primary">
								Our Lifetime Deal Guarantee
							</h2>
							<p className="text-xl text-gray-600">
								Your investment is protected. If you're not satisfied with
								MooseMail within the first 30 days, we'll refund your purchase -
								no questions asked.
							</p>
							<div className="flex flex-col items-center gap-4">
								<Link href="https://cal.com/mtaimoor/30min" target="_blank">
									<Button size="lg" className="px-8 py-6 text-lg">
										Secure Your Lifetime Access{" "}
										<ArrowRightIcon className="ml-2" />
									</Button>
								</Link>
								<p className="text-sm text-gray-500">
									30-day money-back guarantee • Lifetime updates included
								</p>
							</div>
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

const testimonials = [
	{
		quote:
			"The lifetime deal was a no-brainer for us. We've already generated 3x ROI in just two months using MooseMail's lead generation tools.",
		name: "Michael Chen",
		title: "Growth Lead at TechStart",
	},
	{
		quote:
			"Best investment we've made for our sales team. The email verification alone saves us thousands in bounced emails and blocked domains.",
		name: "Sarah Williams",
		title: "Sales Director at GrowthForce",
	},
];

const faqs = [
	{
		question: "What's included in the lifetime deal?",
		answer:
			"You get unlimited access to all current and future features of MooseMail, including lead generation, email verification, and campaign management tools. Plus, you'll receive all future updates and improvements at no additional cost.",
	},
	{
		question: "How long does the lifetime deal last?",
		answer:
			"Your lifetime access never expires. As long as MooseMail exists, you'll have access to our platform and all future updates.",
	},
	{
		question: "Can I upgrade my plan later?",
		answer:
			"Yes! You can upgrade to a higher tier lifetime plan at any time by paying the difference in price.",
	},
	{
		question: "What happens if I need help?",
		answer:
			"Lifetime deal customers receive priority support via email and live chat. Our team is here to help you succeed.",
	},
];
