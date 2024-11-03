import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const FAQ = () => {
	return (
		<div
			className="w-full flex flex-col items-center justify-center p-4 sm:p-8"
			id="faq"
		>
			<div className="flex flex-col items-center text-center space-y-6 max-w-4xl mb-12">
				<h2 className="text-4xl font-bold text-primary">
					Frequently Asked Questions
				</h2>
				<p className="text-lg text-gray-600">
					Find answers to common questions about MooseMail&apos;s features and
					services
				</p>
			</div>

			<div className="w-full max-w-4xl mx-auto space-y-12">
				<Accordion type="single" collapsible className="w-full">
					{faqItems.map((faq, index) => (
						<AccordionItem key={index} value={`item-${index}`}>
							<AccordionTrigger className="text-left">
								{faq.question}
							</AccordionTrigger>
							<AccordionContent className="text-gray-600">
								{faq.answer}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>

				<div className="w-full max-w-2xl mx-auto mt-12 bg-[#DEF4C6] p-8 rounded-lg text-center flex items-center justify-center flex-col">
					<h2 className="text-2xl font-bold text-primary mb-4">
						Still have questions?
					</h2>
					<p className="text-gray-600 mb-6">
						Can&apos;t find the answer you&apos;re looking for? Please contact
						our support team.
					</p>
					<Link href="/contact">
						<Button>Contact Support</Button>
					</Link>
				</div>
			</div>
		</div>
	);
};

export default FAQ;

const faqItems = [
	{
		question: "What is MooseMail?",
		answer:
			"MooseMail is a comprehensive lead generation and email marketing platform that helps businesses collect, verify, and connect with potential customers through automated email campaigns.",
	},
	{
		question: "How does MooseMail work?",
		answer:
			"MooseMail works in three simple steps: First, we help you collect emails from various social media platforms. Then, we verify these emails to ensure they're valid. Finally, you can use our platform to send targeted email campaigns to your verified contacts.",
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
	{
		question: "What counts as a credit?",
		answer: "1 credit = 1 request",
	},
];
