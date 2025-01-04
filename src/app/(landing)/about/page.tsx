import { Metadata } from "next";
import Footer from "../_sections/footer";
import Navbar from "../_sections/navbar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

// Simple icon components using SVG
const InnovationIcon = ({ className }: { className?: string }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		className={className}
	>
		<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
	</svg>
);

const CustomerSuccessIcon = ({ className }: { className?: string }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		className={className}
	>
		<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
		<circle cx="9" cy="7" r="4" />
		<path d="M23 21v-2a4 4 0 0 0-3-3.87" />
		<path d="M16 3.13a4 4 0 0 1 0 7.75" />
	</svg>
);

const PrivacyIcon = ({ className }: { className?: string }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		className={className}
	>
		<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
	</svg>
);

const SimplicityIcon = ({ className }: { className?: string }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		className={className}
	>
		<circle cx="12" cy="12" r="10" />
		<path d="M8 14s1.5 2 4 2 4-2 4-2" />
		<line x1="9" y1="9" x2="9.01" y2="9" />
		<line x1="15" y1="9" x2="15.01" y2="9" />
	</svg>
);

export const metadata: Metadata = {
	title: `About Us | ${siteConfig.name}`,
	description: `Learn about ${siteConfig.name}'s mission to revolutionize lead generation and email marketing through innovative solutions.`,
	openGraph: {
		title: `About Us | ${siteConfig.name}`,
		description: `Learn about ${siteConfig.name}'s mission to revolutionize lead generation and email marketing through innovative solutions.`,
		images: ["/images/about/team.jpg"],
	},
};

const values = [
	{
		title: "Innovation",
		description:
			"We constantly push boundaries to deliver cutting-edge solutions that make lead generation and email marketing more effective.",
		icon: <InnovationIcon className="w-6 h-6 text-primary" />,
	},
	{
		title: "Customer Success",
		description:
			"Your success is our success. We're committed to providing the support and tools you need to achieve your goals.",
		icon: <CustomerSuccessIcon className="w-6 h-6 text-primary" />,
	},
	{
		title: "Data Privacy",
		description:
			"We maintain the highest standards of data privacy and security to protect your information and your customers' data.",
		icon: <PrivacyIcon className="w-6 h-6 text-primary" />,
	},
	{
		title: "Simplicity",
		description:
			"We believe powerful tools don't have to be complicated. Our platform is designed to be intuitive and easy to use.",
		icon: <SimplicityIcon className="w-6 h-6 text-primary" />,
	},
];

export default function About() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								Revolutionizing Lead Generation & Email Marketing
							</h1>
							<p className="text-lg md:text-xl text-gray-600">
								At {siteConfig.name}, we&apos;re on a mission to help businesses
								grow by providing powerful, easy-to-use tools for lead
								generation and email marketing automation.
							</p>
						</div>

						<Separator className="w-full" />
					</div>

					<div className="pb-20 px-6">
						<div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">
							<div className="space-y-6">
								<h2 className="text-3xl font-bold text-primary">Our Story</h2>
								<p className="text-gray-600">
									Founded in 2024, {siteConfig.name} emerged from a simple
									observation: businesses needed a better way to connect with
									their potential customers. We saw the challenges companies
									faced with lead generation and email marketing, and we decided
									to create a solution that would make these processes simpler,
									more efficient, and more effective.
								</p>
								<p className="text-gray-600">
									Today, we&apos;re proud to help thousands of businesses
									worldwide reach their target audience and grow their customer
									base through our innovative platform.
								</p>
							</div>
							<div className="space-y-6">
								<h2 className="text-3xl font-bold text-primary">Our Values</h2>
								<div className="space-y-4">
									{values.map((value, index) => (
										<div key={index} className="flex gap-4">
											<div className="w-12 h-12 bg-[#DEF4C6] rounded-lg flex items-center justify-center shrink-0">
												{value.icon}
											</div>
											<div>
												<h3 className="font-semibold text-xl text-primary">
													{value.title}
												</h3>
												<p className="text-gray-600">{value.description}</p>
											</div>
										</div>
									))}
								</div>
							</div>
						</div>
					</div>

					<div className="py-20 px-6 bg-[#DEF4C6] text-center">
						<div className="max-w-3xl mx-auto space-y-6 flex items-center flex-col justify-center">
							<h2 className="text-3xl md:text-4xl font-bold text-primary">
								Join Us in Shaping the Future of Lead Generation
							</h2>
							<p className="text-lg text-gray-600">
								Whether you&apos;re a small startup or a large enterprise,
								we&apos;re here to help you reach your business goals through
								effective lead generation and email marketing.
							</p>
							<Link href="/sign-up">
								<Button size="lg" className="flex items-center gap-2">
									Get Started Today <ArrowRightIcon className="w-4 h-4" />
								</Button>
							</Link>
						</div>
					</div>
				</div>
			</main>
			<Footer />
		</>
	);
}
