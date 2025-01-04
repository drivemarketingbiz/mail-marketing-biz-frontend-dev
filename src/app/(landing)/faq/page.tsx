import { Metadata } from "next";
import Footer from "../_sections/footer";
import Navbar from "../_sections/navbar";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `FAQ | ${siteConfig.name}`,
	description: `Frequently asked questions about ${siteConfig.name}'s lead generation and email marketing solutions.`,
	openGraph: {
		title: `FAQ | ${siteConfig.name}`,
		description: `Frequently asked questions about ${siteConfig.name}'s lead generation and email marketing solutions.`,
	},
};

const faqSections = [
	{
		title: "General Questions",
		questions: [
			{
				question: `What is ${siteConfig.name}?`,
				answer: `${siteConfig.name} is a comprehensive lead generation and email marketing platform that helps businesses collect, verify, and connect with potential customers through automated email campaigns.`,
			},
			{
				question: `How does ${siteConfig.name} work?`,
				answer: `${siteConfig.name} works in three simple steps: First, we help you collect emails from various social media platforms. Then, we verify these emails to ensure they're valid. Finally, you can use our platform to send targeted email campaigns to your verified contacts.`,
			},
			{
				question: `Is ${siteConfig.name} suitable for my business?`,
				answer: `${siteConfig.name} is designed for businesses of all sizes, from startups to enterprises. If you're looking to grow your customer base through email marketing and lead generation, ${siteConfig.name} is for you.`,
			},
		],
	},
	{
		title: "Lead Generation",
		questions: [
			{
				question: `Which platforms can I collect leads from?`,
				answer: `${siteConfig.name} supports lead generation from major professional networks including LinkedIn, Instagram, and Twitter. We're constantly adding support for new platforms.`,
			},
			{
				question: "How accurate is the email collection?",
				answer:
					"Our advanced algorithms ensure high accuracy in email collection. Additionally, our email verification system helps ensure that the collected emails are valid and active.",
			},
			{
				question: "Is there a limit to how many leads I can collect?",
				answer:
					"The number of leads you can collect depends on your subscription plan. Check our pricing page for detailed information about plan limits.",
			},
			{
				question: "Is scraping publicly available data legal?",
				answer:
					"Yes, scraping publicly available data is legal! Twitter and Instagram both lost recent lawsuits trying to stop Bright Data from scraping their data.",
			},
			{
				question: "What kind of data can I scrape?",
				answer:
					"You can scrape various types of data, including user profiles, posts, comments, likes, followers, and more. Each platform's API endpoints provide different types of data. Check out our docs. And we're adding more all the time!",
			},
		],
	},
	{
		title: "Email Verification",
		questions: [
			{
				question: "How does email verification work?",
				answer:
					"Our email verification system checks multiple parameters including MX records, syntax, and mail server responses to determine if an email address is valid and active.",
			},
			{
				question: "How long does verification take?",
				answer:
					"Verification time depends on the number of emails being verified. Most verification jobs are completed within minutes to a few hours.",
			},
			{
				question: "What is the accuracy rate of email verification?",
				answer:
					"Our email verification system maintains an accuracy rate of over 95%. We use multiple verification methods to ensure the highest possible accuracy.",
			},
		],
	},
	{
		title: "Billing & Support",
		questions: [
			{
				question: "What payment methods do you accept?",
				answer:
					"We accept all major credit cards and PayPal. For enterprise plans, we also support wire transfers and purchase orders.",
			},
			{
				question: "Can I cancel my subscription anytime?",
				answer:
					"Yes, you can cancel your subscription at any time. Your service will continue until the end of your current billing period.",
			},
			{
				question: "How can I get support?",
				answer:
					"We offer support through email at support@marketing.biz. Enterprise customers also get access to priority support with faster response times.",
			},
			{
				question: "What support do you offer?",
				answer:
					"We offer priority email support for our paid plans. Additionally, our documentation and resources are available to help you get the most out of our APIs.",
			},
			{
				question: "Can I request a custom plan?",
				answer:
					"Yes, if you have higher usage requirements or need special features, you can contact us to discuss a custom plan tailored to your needs.",
			},
			{
				question: "What counts as a credit?",
				answer: "1 credit = 1 request",
			},
		],
	},
];

export default function FAQ() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								Frequently Asked Questions
							</h1>
							<p className="text-lg md:text-xl text-gray-600">
								Find answers to common questions about {siteConfig.name}&apos;s
								features, pricing, and services.
							</p>
						</div>

						<div className="w-full max-w-4xl mx-auto space-y-12">
							{faqSections.map((section, index) => (
								<div key={index} className="space-y-6">
									<h2 className="text-2xl font-bold text-primary">
										{section.title}
									</h2>
									<Accordion type="single" collapsible className="w-full">
										{section.questions.map((faq, faqIndex) => (
											<AccordionItem
												key={faqIndex}
												value={`item-${index}-${faqIndex}`}
											>
												<AccordionTrigger className="text-left">
													{faq.question}
												</AccordionTrigger>
												<AccordionContent className="text-gray-600">
													{faq.answer}
												</AccordionContent>
											</AccordionItem>
										))}
									</Accordion>
								</div>
							))}
						</div>

						<div className="w-full max-w-2xl mx-auto mt-12 bg-[#DEF4C6] p-8 rounded-lg text-center flex items-center justify-center flex-col">
							<h2 className="text-2xl font-bold text-primary mb-4">
								Still have questions?
							</h2>
							<p className="text-gray-600 mb-6">
								Can&apos;t find the answer you&apos;re looking for? Please
								contact our support team.
							</p>
							<Link href="/contact">
								<Button>Contact Support</Button>
							</Link>
						</div>
					</div>
				</div>
			</main>
			<Footer />
		</>
	);
}
