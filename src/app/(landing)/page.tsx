"use client";

import Header from "./_sections/header";
import Pricing from "./_sections/pricing";
import Process from "./_sections/process";

export default function Home() {
	return (
		<main className="relative max-w-[1440px] mx-auto">
			<Header />
			<Process />
			<Pricing />
		</main>
	);
}
