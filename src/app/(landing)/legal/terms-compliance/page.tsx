import { Metadata } from "next";
import Footer from "../../_sections/footer";
import Navbar from "../../_sections/navbar";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `Terms Compliance | ${siteConfig.name}`,
	description: `Learn how ${siteConfig.name} complies with terms and conditions for data collection.`,
	openGraph: {
		title: `Terms Compliance | ${siteConfig.name}`,
		description: `Learn how ${siteConfig.name} complies with terms and conditions for data collection.`,
	},
};

export default function TermsCompliance() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								How We Comply With Terms & Conditions
							</h1>
							<p className="text-lg md:text-xl text-gray-600">
								Our Commitment to Legal and Ethical Data Collection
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

							<div className="space-y-4">
								<h2 className="text-2xl font-bold text-primary">
									Common Questions
								</h2>
								<div className="space-y-6">
									{faq.map((item, index) => (
										<div key={index} className="space-y-2">
											<h3 className="text-xl font-semibold text-gray-800">
												{item.question}
											</h3>
											<p className="text-gray-600">{item.answer}</p>
										</div>
									))}
								</div>
							</div>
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
		title: "Our Approach",
		content: [
			"We are well aware of recent TikTok lawsuits and cease and desist letters. So we will layout how we scrape TikTok profiles and #Hashtags and Keywords to prove we are following all terms and conditions.",
		],
	},
	{
		title: "No Direct Platform Access",
		content: [
			"We don't log into TikTok or Instagram to access data. One of the biggest problems companies have is asking their users for TikTok or Instagram information, then using that profile to scrape unauthorized resources on behalf of them as well!",
		],
	},
	{
		title: "Our Collection Method",
		content: [
			`We take a different approach by strictly scraping Google SERPs. "Since information on Google SERPs is also publicly available and non-password protected, ${siteConfig.name} doesn't break CFAA by scraping it"`,
		],
	},
	{
		title: "Our Commitment",
		content: [
			"As you can see we do not log into TikTok or Instagram to scrape. We do not use ANY accounts to scrape or IP's to try and get by blocked access. We are fully committed to complying with all terms and conditions.",
		],
	},
];

const faq = [
	{
		question: "Can you actually scrape TikTok Profiles?",
		answer:
			"We never ask for TikTok links because that's clearly violating terms of use. To do what we do, simply input the profile name into Google search and we will scrape any emails on the search results pages. We do not need to log into TikTok to do anything.",
	},
	{
		question: "Are you scraping personal emails?",
		answer:
			"No. If a TikTok or Instagram profile has a public business email address and the business has posted the email address for customers to use, then it is not a violation of the website's terms of service to scrape the email address. In this case, the business has made the email address publicly available and has given permission for it to be used by customers. Scraping the email address in this situation would not be considered violation of TikTok terms of use. We scrape 100% business pages since those are the ones publicly available on Google search.",
	},
];
