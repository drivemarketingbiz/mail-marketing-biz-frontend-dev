"use client";

import { motion } from "framer-motion";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import { siteConfig } from "@/config/site";

const faqs = [
	{
		question: `What is ${siteConfig.name} and how can it help my business?`,
		answer: `${siteConfig.name} is an all-in-one business management platform that helps you manage leads, engage with clients, and close deals more efficiently. It includes features like lead management, email campaigns, contact organization, and automated workflows to streamline your business processes.`,
	},
	{
		question: "Is there a free trial available?",
		answer: `Yes! We offer a free trial that gives you access to core features so you can experience how ${siteConfig.name} can benefit your business. No credit card is required to start your trial.`,
	},
	{
		question: `Can I export my data from ${siteConfig.name}?`,
		answer: `Absolutely! ${siteConfig.name} allows you to export your contacts, leads, and other data in common formats like CSV. This makes it easy to backup your data or integrate with other tools you use.`,
	},
	{
		question: `How secure is my data with ${siteConfig.name}?`,
		answer: `We take security seriously. Your data is encrypted both in transit and at rest, and we maintain strict access controls. We regularly perform security audits and follow industry best practices to keep your information safe.`,
	},
	{
		question: "What kind of support do you offer?",
		answer: `We provide comprehensive support including email support, detailed documentation, video tutorials, and a knowledge base. Premium plans include priority support with faster response times and dedicated account managers.`,
	},
	{
		question: `Can I integrate ${siteConfig.name} with other tools?`,
		answer: `Yes! ${siteConfig.name} integrates with many popular business tools and services. We offer API access for custom integrations, and our platform works seamlessly with email providers, calendar apps, and other essential business software.`,
	},
];

const FAQs = () => {
	return (
		<section className="w-full mx-auto" id="faq">
			<div className="max-w-4xl mx-auto">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5 }}
					className="text-center space-y-4 mb-12"
				>
					<span className="text-sm font-medium px-3 py-1 rounded-full bg-accent text-accent-foreground inline-block">
						FAQ
					</span>
					<h2 className="text-2xl md:text-4xl font-bold">
						Frequently Asked Questions
					</h2>
					<p className="text-muted-foreground max-w-2xl mx-auto">
						Find answers to common questions about {siteConfig.name} and how it
						can help your business grow
					</p>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5, delay: 0.2 }}
					className="space-y-4"
				>
					<Accordion type="single" collapsible className="w-full">
						{faqs.map((faq, index) => (
							<motion.div
								key={index}
								initial={{ opacity: 0, y: 20 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ duration: 0.5, delay: 0.1 * index }}
							>
								<AccordionItem value={`item-${index}`}>
									<AccordionTrigger className="text-left">
										{faq.question}
									</AccordionTrigger>
									<AccordionContent className="text-muted-foreground">
										{faq.answer}
									</AccordionContent>
								</AccordionItem>
							</motion.div>
						))}
					</Accordion>
				</motion.div>
			</div>
		</section>
	);
};

export default FAQs;
