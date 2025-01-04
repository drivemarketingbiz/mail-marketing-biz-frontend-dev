import { Metadata } from "next";
import Footer from "../_sections/footer";
import Navbar from "../_sections/navbar";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `Privacy Policy | ${siteConfig.name}`,
	description: `Learn about ${siteConfig.name}'s privacy policy and how we protect your data.`,
	openGraph: {
		title: `Privacy Policy | ${siteConfig.name}`,
		description: `Learn about ${siteConfig.name}'s privacy policy and how we protect your data.`,
	},
};

export default function Privacy() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								Privacy Policy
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
		title: "Introduction",
		content: [
			`At ${siteConfig.name}, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website and services.`,
			`By using ${siteConfig.name}, you agree to the collection and use of information in accordance with this policy.`,
		],
	},
	{
		title: "Information We Collect",
		content: [
			"We collect information that you provide directly to us, including:",
			"• Personal information (name, email address, billing information)",
			"• Account credentials",
			"• Communication data",
			"• Usage data and analytics",
		],
	},
	{
		title: "How We Use Your Information",
		content: [
			"We use the collected information for various purposes:",
			"• To provide and maintain our service",
			"• To notify you about changes to our service",
			"• To provide customer support",
			"• To detect, prevent and address technical issues",
			"• To comply with legal obligations",
		],
	},
	{
		title: "Data Security",
		content: [
			"We implement appropriate technical and organizational measures to maintain the security of your personal information.",
			"While we strive to use commercially acceptable means to protect your personal information, we cannot guarantee its absolute security.",
		],
	},
	{
		title: "Third-Party Services",
		content: [
			"Our service may contain links to third-party websites. We are not responsible for the privacy practices or content of these third-party sites.",
			"We recommend reviewing the privacy policies of any third-party services you access through our service.",
		],
	},
	{
		title: "Changes to This Privacy Policy",
		content: [
			"We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.",
			"You are advised to review this Privacy Policy periodically for any changes.",
		],
	},
	{
		title: "Contact Us",
		content: [
			`If you have any questions about this Privacy Policy, please contact us at:`,
			"• Email: privacy@marketing.biz",
		],
	},
];
