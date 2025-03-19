import { redirect } from "next/navigation";
import FAQs from "./_sections/faq";
import FeatureSet from "./_sections/feature-set";
import Features from "./_sections/features";
import Footer from "./_sections/footer";
import Header from "./_sections/header";
import HighlightedFeature from "./_sections/highlighted-feature";
import Pricing from "./_sections/pricing";
import Process from "./_sections/process";

export default function Home() {
	redirect("/sign-in");

	return (
		<>
			<main className="relative max-w-[1440px] mx-auto space-y-16 md:space-y-32">
				<Header />
				<Process />
				<Features />
				<FeatureSet />
				<HighlightedFeature />
				<Pricing />
				<FAQs />
				<Footer />
			</main>
		</>
	);
}
