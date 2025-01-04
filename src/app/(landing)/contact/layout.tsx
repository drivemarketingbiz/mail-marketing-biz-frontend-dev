import { siteConfig } from "@/config/site";
import { Metadata } from "next";

export const metadata: Metadata = {
	title: `Contact Us | ${siteConfig.name}`,
	description: `Get in touch with ${siteConfig.name}'s support team. We're here to help you with any questions about our lead generation and email marketing solutions.`,
	openGraph: {
		title: `Contact Us | ${siteConfig.name}`,
		description: `Get in touch with ${siteConfig.name}'s support team. We're here to help you with any questions about our lead generation and email marketing solutions.`,
	},
};

export default function ContactLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return children;
}
