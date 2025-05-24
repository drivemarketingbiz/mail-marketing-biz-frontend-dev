import { Metadata } from "next";
import Footer from "../../_sections/footer";
import Navbar from "../../_sections/navbar";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { SiScrapbox } from "react-icons/si";
import {
	MdMarkEmailRead,
	MdEmail,
	MdOutlineImportContacts,
	MdAttachEmail,
} from "react-icons/md";
import { TbHomeFilled } from "react-icons/tb";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `Lead Generation Solutions | ${siteConfig.name}`,
	description: `Transform your business growth with ${siteConfig.name}'s powerful lead generation tools. Collect verified emails from your target audience across multiple platforms.`,
	openGraph: {
		title: `Lead Generation Solutions | ${siteConfig.name}`,
		description: `Transform your business growth with ${siteConfig.name}'s powerful lead generation tools. Collect verified emails from your target audience across multiple platforms.`,
		images: ["/images/features/leadGeneration.png"],
	},
};

export default function LeadGeneration() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col md:flex-row items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex-1 space-y-6">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								Generate High-Quality Leads at Scale
							</h1>
							<p className="text-lg md:text-xl text-gray-600 max-w-xl">
								Transform your business growth with {siteConfig.name}&apos;s
								powerful lead generation tools. Collect verified emails from
								your target audience across multiple platforms.
							</p>
							<div className="flex items-center gap-4">
								<Link href="/sign-up">
									<Button className="flex items-center gap-2">
										Start Generating Leads{" "}
										<ArrowRightIcon className="w-4 h-4" />
									</Button>
								</Link>
								<Link href="/sign-up">
									<Button variant="outline">View Demo</Button>
								</Link>
							</div>
						</div>
						<div className="flex-1">
							<Image
								src="/images/features/leadGeneration.png"
								width={600}
								height={400}
								alt="Lead Generation"
								className="rounded-lg"
							/>
						</div>
					</div>

					<div className="py-20 px-6 bg-[#EFFDE0]">
						<h2 className="text-3xl md:text-4xl font-bold text-center text-primary mb-16">
							Why Choose {siteConfig.name} for Lead Generation?
						</h2>
						<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
							{features.map((feature, index) => (
								<div
									key={index}
									className="bg-background p-6 rounded-lg space-y-4"
								>
									<div className="w-12 h-12 bg-[#DEF4C6] rounded-lg flex items-center justify-center">
										{feature.icon}
									</div>
									<h3 className="text-xl font-semibold text-primary">
										{feature.title}
									</h3>
									<p className="text-gray-600">{feature.description}</p>
								</div>
							))}
						</div>
					</div>

					<div className="py-20 px-6 text-center">
						<div className="max-w-3xl mx-auto space-y-6 flex items-center flex-col justify-center">
							<h2 className="text-3xl md:text-4xl font-bold text-primary">
								Ready to Supercharge Your Lead Generation?
							</h2>
							<p className="text-lg text-gray-600 max-w-xl">
								Join thousands of businesses already using {siteConfig.name} to
								generate and convert leads.
							</p>
							<Link href="/sign-up">
								<Button size="lg">Get Started Now</Button>
							</Link>
						</div>
					</div>
				</div>
			</main>
			<Footer />
		</>
	);
}

const features = [
	{
		title: "Multi-Platform Scraping",
		description:
			"Collect leads from Instagram, TikTok, and other social platforms with our advanced scraping tools.",
		icon: <SiScrapbox className="w-6 h-6 text-primary" />,
	},
	{
		title: "Email Verification",
		description:
			"Ensure high deliverability with our built-in email verification system.",
		icon: <MdMarkEmailRead className="w-6 h-6 text-primary" />,
	},
	{
		title: "Automated Collection",
		description: "Set up automated lead collection campaigns that run 24/7.",
		icon: <MdEmail className="w-6 h-6 text-primary" />,
	},
	{
		title: "Export Flexibility",
		description:
			"Export your leads in CSV format for easy integration with your existing tools.",
		icon: <MdOutlineImportContacts className="w-6 h-6 text-primary" />,
	},
	{
		title: "Advanced Filtering",
		description:
			"Filter leads based on various criteria to target your ideal audience.",
		icon: <MdAttachEmail className="w-6 h-6 text-primary" />,
	},
	{
		title: "Real-time Analytics",
		description:
			"Track your lead generation campaigns with detailed analytics and insights.",
		icon: <TbHomeFilled className="w-6 h-6 text-primary" />,
	},
];
