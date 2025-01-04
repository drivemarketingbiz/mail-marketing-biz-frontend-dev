import { Metadata } from "next";
import Footer from "../_sections/footer";
import Navbar from "../_sections/navbar";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `Terms of Service | ${siteConfig.name}`,
	description: `Read ${siteConfig.name}'s terms of service and user agreement.`,
	openGraph: {
		title: `Terms of Service | ${siteConfig.name}`,
		description: `Read ${siteConfig.name}'s terms of service and user agreement.`,
	},
};

export default function Terms() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								Terms of Service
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
		title: "Agreement to Terms",
		content: [
			`By accessing or using ${siteConfig.name}, you agree to be bound by these Terms of Service and all applicable laws and regulations.`,
			"If you do not agree with any of these terms, you are prohibited from using or accessing this site.",
		],
	},
	{
		title: "Use License",
		content: [
			`Permission is granted to temporarily access ${siteConfig.name} for personal or business use, subject to the following restrictions:`,
			"• You must not modify or copy the materials",
			"• You must not use the materials for any commercial purpose without our consent",
			`• You must not attempt to reverse engineer any software contained on ${siteConfig.name}`,
			"This license shall automatically terminate if you violate any of these restrictions.",
		],
	},
	{
		title: "User Responsibilities",
		content: [
			`When using ${siteConfig.name}, you agree to:`,
			"• Provide accurate and complete information",
			"• Maintain the security of your account",
			"• Comply with all applicable laws and regulations",
			"• Not engage in any activity that interferes with or disrupts the service",
		],
	},
	{
		title: "Service Modifications",
		content: [
			"We reserve the right to modify or discontinue, temporarily or permanently, the service with or without notice.",
			"We shall not be liable to you or any third party for any modification, suspension, or discontinuance of the service.",
		],
	},
	{
		title: "Payment Terms",
		content: [
			"Subscription fees are billed in advance on a monthly or annual basis.",
			`You agree to pay all fees associated with your use of ${siteConfig.name}.`,
			"All fees are non-refundable except as required by law or as explicitly stated in these terms.",
		],
	},
	{
		title: "Limitation of Liability",
		content: [
			`${siteConfig.name} shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the service.`,
			"In no event shall our liability exceed the amount you paid for the service during the 12 months preceding the claim.",
		],
	},
	{
		title: "Governing Law",
		content: [
			"These terms shall be governed by and construed in accordance with the laws of [Jurisdiction], without regard to its conflict of law provisions.",
			"Any disputes arising from these terms will be subject to the exclusive jurisdiction of the courts of [Jurisdiction].",
		],
	},
];
