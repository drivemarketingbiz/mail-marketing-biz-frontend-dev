"use client";

import Header from "./_sections/header";
import Process from "./_sections/process";

export default function Home() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto space-y-16 md:space-y-32">
				<Header />
				<Process />
			</main>
		</>
	);
}
