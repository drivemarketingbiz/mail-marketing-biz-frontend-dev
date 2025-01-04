import { Metadata } from "next";
import Footer from "../../_sections/footer";
import Navbar from "../../_sections/navbar";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `Refund Policy | ${siteConfig.name}`,
	description: `Learn about ${siteConfig.name}'s refund policy and procedures.`,
	openGraph: {
		title: `Refund Policy | ${siteConfig.name}`,
		description: `Learn about ${siteConfig.name}'s refund policy and procedures.`,
	},
};

const sections = [
	{
		title: "Overview",
		content: [
			`At ${siteConfig.name}, we want you to be completely satisfied with our services. This refund policy outlines the circumstances under which we provide refunds for our services.`,
		],
	},
	{
		title: "Subscription Refunds",
		content: [
			"We offer a 7-day money-back guarantee for new subscriptions. If you're not satisfied with our service within the first 7 days of your subscription, you can request a full refund.",
			"After the initial 7-day period, subscriptions are non-refundable for the current billing period. Cancellations will stop future billing but will not generate a refund for the current period.",
		],
	},
	{
		title: "Credit Package Refunds",
		content: [
			"Unused credits are non-refundable. Once credits are purchased, they remain valid in your account until used.",
			"If technical issues prevent you from using your credits, please contact our support team for assistance.",
		],
	},
	{
		title: "Refund Process",
		content: [
			"To request a refund within the eligible period:",
			"• Contact our support team at support@marketing.biz",
			"• Include your account email and reason for the refund",
			"• We will process eligible refund requests within 5-10 business days",
			"• Refunds will be issued to the original payment method",
		],
	},
	{
		title: "Exceptions",
		content: [
			"We reserve the right to deny refund requests that we determine are not made in good faith or are an attempt to abuse our refund policy.",
			"Enterprise plans and custom packages may have different refund terms specified in their service agreements.",
		],
	},
	{
		title: "Contact Us",
		content: [
			`If you have questions about our refund policy or need to request a refund, please contact our support team at support@${siteConfig.name}.com.`,
		],
	},
];

export default function RefundPolicy() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								Refund Policy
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
