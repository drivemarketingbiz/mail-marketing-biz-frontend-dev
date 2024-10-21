"use client";

import CTA from "./_sections/cta";
import Footer from "./_sections/footer";
import Header from "./_sections/header";
import Pricing from "./_sections/pricing";
import Process from "./_sections/process";
import Testimonials from "./_sections/testimonials";

export default function Home() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto space-y-32">
				<Header />
				<Process />
				<Pricing />
				<Testimonials />
				<CTA />
			</main>
			<Footer />
		</>
	);
}
