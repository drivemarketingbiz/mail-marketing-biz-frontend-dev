"use client";

import Link from "next/link";
import CTA from "./_sections/cta";
import FAQ from "./_sections/faq";
import Features from "./_sections/features";
import Footer from "./_sections/footer";
import Header from "./_sections/header";
import Pricing from "./_sections/pricing";
import Process from "./_sections/process";
import Testimonials from "./_sections/testimonials";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto space-y-16 md:space-y-32">
				<Header />
				<Process />
				<Features />
				<Pricing />
				<div className="w-full bg-[#DEF4C6] py-20 px-6">
					<div className="max-w-4xl mx-auto text-center space-y-8 flex items-center flex-col">
						<div className="inline-flex items-center justify-center">
							<span className="px-4 py-1.5 rounded-full text-sm font-medium bg-primary/10 text-primary">
								🔥 Limited Time Offer
							</span>
						</div>
						<h2 className="text-4xl md:text-5xl font-bold text-primary">
							Want Unlimited Access Forever?
						</h2>
						<p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
							Lock in lifetime access to MooseMail's powerful lead generation
							tools. Pay once, benefit forever with our exclusive lifetime
							deals.
						</p>
						<div className="flex flex-col sm:flex-row gap-4 justify-center">
							<Link href="/lifetime">
								<Button size="lg" className="min-w-[200px]">
									View Lifetime Deals{" "}
									<ArrowRightIcon className="ml-2 h-4 w-4" />
								</Button>
							</Link>
						</div>
					</div>
				</div>
				<Testimonials />
				<FAQ />
				<CTA />
			</main>
			<Footer />
		</>
	);
}
