import { Metadata } from "next";
import Footer from "../../_sections/footer";
import Navbar from "../../_sections/navbar";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `GDPR Policy | ${siteConfig.name}`,
	description: `Learn about ${siteConfig.name}'s GDPR compliance and data protection measures.`,
	openGraph: {
		title: `GDPR Policy | ${siteConfig.name}`,
		description: `Learn about ${siteConfig.name}'s GDPR compliance and data protection measures.`,
	},
};

export default function GDPR() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								GDPR Compliance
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
		title: "Our Commitment",
		content: [
			`At ${siteConfig.name}, we are committed to protecting the privacy and personal data of our clients and customers. We have implemented a number of measures to ensure that we are compliant with the General Data Protection Regulation (GDPR).`,
		],
	},
	{
		title: "Purpose of Data Collection",
		content: [
			"We collect personal data for the purpose of conducting B2B sales and establishing legitimate interest. The data we collect includes contact information such as names, email addresses, and phone numbers. This data is necessary for us to communicate with potential clients and customers about our products and services.",
		],
	},
	{
		title: "Legal Basis for Data Collection",
		content: [
			"Our legal basis for collecting personal data is legitimate interest. This means that we have a legitimate reason for collecting and using the data, and that the interests of the individual are not outweighed by our interests.",
		],
	},
	{
		title: "Data Minimization",
		content: [
			"We only collect the personal data that is necessary for the purpose of conducting B2B sales and establishing legitimate interest. We do not collect any unnecessary or excessive data.",
		],
	},
	{
		title: "Data Security",
		content: [
			"We have implemented appropriate technical and organizational measures to protect the personal data we collect from unauthorized access, use, disclosure, or destruction. This includes encryption, access controls, and regular data backups.",
		],
	},
	{
		title: "Data Subject Rights",
		content: [
			"Individuals have the right to access, rectify, erase, restrict, and object to the processing of their personal data. They also have the right to withdraw their consent at any time. We have procedures in place to ensure that these rights are respected and that individuals can easily exercise their rights.",
			"Email us at support@marketing.biz if you want ANY data removed.",
		],
	},
	{
		title: "Data Retention",
		content: [
			"We retain personal data for as long as it is necessary for the purpose for which it was collected. Once the data is no longer needed, we delete or anonymize it in accordance with GDPR requirements.",
		],
	},
	{
		title: "Making Sure You Comply",
		content: [
			"By accessing our website and utilizing our leads, you agree to take full responsibility for your actions and comply with all applicable laws and regulations. Our responsibility is limited to providing the leads, and what you choose to do with them is entirely at your own discretion. By signing up, you acknowledge and agree to these terms.",
		],
	},
];
