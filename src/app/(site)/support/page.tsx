"use client";

import PageHeader from "@/components/pageheader";
import { Badge } from "@/components/ui/badge";
import SupportSearch from "./_components/support-search";
import PopularTopics from "./_components/popular-topics";
import ContactOptions from "./_components/contact-options";
import FaqSection from "./_components/faq-section";

export default function SupportPage() {
	return (
		<div className="w-full space-y-6">
			<PageHeader
				title="Support Center"
				description="Get help with your account, find answers to common questions, and contact our support team."
			>
				<div className="flex items-center gap-2">
					<Badge variant="secondary">24/7 Support</Badge>
					<Badge variant="outline">Response within 2 hours</Badge>
				</div>
			</PageHeader>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2 space-y-6">
					<SupportSearch />
					<PopularTopics />
					<FaqSection />
				</div>
				<div className="space-y-6">
					<ContactOptions />
				</div>
			</div>
		</div>
	);
}
