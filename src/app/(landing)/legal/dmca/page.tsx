import { Metadata } from "next";
import Footer from "../../_sections/footer";
import Navbar from "../../_sections/navbar";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `DMCA Policy | ${siteConfig.name}`,
	description: `Learn about ${siteConfig.name}'s DMCA compliance and web scraping regulations.`,
	openGraph: {
		title: `DMCA Policy | ${siteConfig.name}`,
		description: `Learn about ${siteConfig.name}'s DMCA compliance and web scraping regulations.`,
	},
};

export default function DMCA() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								Web Scraping and DMCA
							</h1>
							<p className="text-lg md:text-xl text-gray-600">
								Last updated: November 2, 2024
							</p>
						</div>

						<Separator className="w-full" />

						<div className="max-w-4xl w-full space-y-8">
							{sections.map((section, index) => (
								<div key={index} className="space-y-4">
									<h2 className="text-2xl font-bold text-primary">
										{section.title}
									</h2>
									<div className="space-y-4 text-gray-600">
										{section.content.map((paragraph, pIndex) => (
											<p key={pIndex}>{paragraph}</p>
										))}
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			</main>
			<Footer />
		</>
	);
}

const sections = [
	{
		title: "Copyright Protection and DMCA",
		content: [
			"Copyright claims are often brought by data hosts against scrapers. In the United States, copyrighted work is protected by the Digital Millennium Copyright Act (DMCA).",
			"Nonetheless, it's widely known that facts alone can't be copyrighted, so DMCA and similar legislation won't protect data hosts against scrapers unless they have full control over the copyright of the stored content. The point is that the transfer of copyright ownership generally requires a written agreement signed by the copyright owner.",
			"While it's true that 'the creative selection, coordination and arrangement of information and materials forming a database or compilation may be protected by copyright' (cendi.gov), this protection doesn't extend to the facts stored in the database. Put simply, copyright is meant to protect originality and creativity, not facts.",
		],
	},
	{
		title: "Google SERP Example",
		content: [
			"Let's take a Google results page as an example. Its design and layout may be regarded as creative work and hence can be copyrighted. At the same time, facts contained in a results page, including headlines and snippets, are not owned by Google; in fact, they are being pulled from other people's websites without transferring copyright ownership.",
			`Given that results on Google SERPs are not protected by copyright, it's only logical that ${siteConfig.name} doesn't violate DMCA by scraping them.`,
		],
	},
	{
		title: "Legal Considerations",
		content: [
			"Although scraping is legal by itself, it's possible for data hosts to mount legal defenses against scrapers, including CFAA and DMCA violation claims.",
			"The outcomes of recent lawsuits filed against scrapers prove that there are a lot of grey areas in current legislation on this matter, and courts may stand in favor of open access to publicly available information (see Sanding v. Sessions ruling).",
			"Even though data hosts may prevail against scrapers in courts, it's often against their interest to sue. For example, if it weren't for crawling public websites and scraping data from them, Google probably wouldn't even exist.",
		],
	},
	{
		title: "Our Compliance",
		content: [
			`${siteConfig.name} doesn't violate CFAA or DMCA when scraping publicly available information from Google SERPs. You can rest assured: using ${siteConfig.name} services is legal, it's not the violation of the law. By the same token, you can't break Google ToS by simply getting data through our APIs.`,
		],
	},
	{
		title: "Disclaimer",
		content: [
			"This article does not constitute legal advice. You should seek the counsel of an attorney on your specific matter to comply with the laws in your jurisdiction.",
		],
	},
];
