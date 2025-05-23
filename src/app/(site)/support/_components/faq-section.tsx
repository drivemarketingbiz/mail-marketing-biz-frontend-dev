"use client";

import { HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
	{
		question: "How do I get started with the API?",
		answer:
			"To get started with our API, first create an account and generate your API key from the dashboard. Then follow our quick start guide in the documentation to make your first API call. You can find detailed examples and code snippets for various programming languages.",
	},
	{
		question: "What are the rate limits for my plan?",
		answer:
			"Rate limits vary by plan: Growth plan allows 100 requests per hour, Business plan allows 1,000 requests per hour, and Enterprise plans have custom limits. You can check your current usage and limits in your dashboard under the API section.",
	},
	{
		question: "How accurate is the email verification?",
		answer:
			"Our email verification service has a 99.5% accuracy rate. We use multiple validation techniques including syntax checking, domain verification, MX record validation, and disposable email detection to ensure the highest accuracy possible.",
	},
	{
		question: "Can I export my data?",
		answer:
			"Yes, you can export your data at any time. Go to your dashboard, select the data you want to export, and choose from multiple formats including CSV, JSON, and Excel. Large exports are processed in the background and you'll receive an email when ready.",
	},
	{
		question: "How does billing work?",
		answer:
			"We use a credit-based billing system. Each API call consumes credits based on the service used. You can purchase credits monthly or annually, and unused credits roll over to the next month. We also offer auto-recharge to ensure you never run out of credits.",
	},
	{
		question: "Is my data secure?",
		answer:
			"Absolutely. We use enterprise-grade security including 256-bit SSL encryption, SOC 2 compliance, and regular security audits. Your data is encrypted at rest and in transit, and we never share your data with third parties without your explicit consent.",
	},
	{
		question: "How do I upgrade or downgrade my plan?",
		answer:
			"You can change your plan at any time from the billing section in your dashboard. Upgrades take effect immediately, while downgrades take effect at the next billing cycle. We'll prorate any charges and provide credits for unused portions of your current plan.",
	},
	{
		question: "What support do you offer?",
		answer:
			"We offer 24/7 email support for all plans, with average response times under 2 hours. Business and Enterprise plans also include live chat support and priority handling. Enterprise customers get dedicated account management and phone support.",
	},
];

export default function FaqSection() {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<HelpCircle className="h-5 w-5 text-primary" />
					Frequently Asked Questions
				</CardTitle>
			</CardHeader>
			<CardContent className="p-6 pt-0">
				<Accordion type="single" collapsible className="w-full">
					{faqs.map((faq, index) => (
						<AccordionItem key={index} value={`item-${index}`}>
							<AccordionTrigger className="text-left hover:text-primary transition-colors">
								{faq.question}
							</AccordionTrigger>
							<AccordionContent className="text-muted-foreground">
								{faq.answer}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</CardContent>
		</Card>
	);
}
