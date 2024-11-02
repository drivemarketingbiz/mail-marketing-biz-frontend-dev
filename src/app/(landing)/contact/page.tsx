import { Metadata } from "next";
import Footer from "../_sections/footer";
import Navbar from "../_sections/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MdEmail, MdLocationOn, MdPhone } from "react-icons/md";
import Link from "next/link";

export const metadata: Metadata = {
	title: "Contact Us | MooseMail",
	description:
		"Get in touch with MooseMail's support team. We're here to help you with any questions about our lead generation and email marketing solutions.",
	openGraph: {
		title: "Contact Us | MooseMail",
		description:
			"Get in touch with MooseMail's support team. We're here to help you with any questions about our lead generation and email marketing solutions.",
	},
};

const contactInfo = [
	{
		icon: <MdEmail className="w-6 h-6 text-primary" />,
		title: "Email",
		details: "support@moosemail.com",
		description: "Email us for general inquiries",
	},
];

export default function Contact() {
	return (
		<>
			<main className="relative max-w-[1440px] mx-auto">
				<div className="w-full flex flex-col justify-between relative py-6">
					<Navbar />

					<div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
						<div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
							<h1 className="text-4xl md:text-6xl font-bold text-primary">
								Get in Touch
							</h1>
							<p className="text-lg md:text-xl text-gray-600">
								Have questions about MooseMail? We're here to help. Send us a
								message and we'll get back to you as soon as possible.
							</p>
						</div>

						<div className="w-full max-w-6xl mx-auto grid md:grid-cols-2 gap-12 mt-8">
							{/* Contact Form */}
							<div className="bg-white p-8 rounded-lg shadow-sm">
								<h2 className="text-2xl font-bold text-primary mb-6">
									Send us a Message
								</h2>
								<form className="space-y-6">
									<div className="grid grid-cols-2 gap-4">
										<div className="space-y-2">
											<label className="text-sm font-medium">First Name</label>
											<Input placeholder="John" />
										</div>
										<div className="space-y-2">
											<label className="text-sm font-medium">Last Name</label>
											<Input placeholder="Doe" />
										</div>
									</div>
									<div className="space-y-2">
										<label className="text-sm font-medium">Email</label>
										<Input type="email" placeholder="john@example.com" />
									</div>
									<div className="space-y-2">
										<label className="text-sm font-medium">Subject</label>
										<Input placeholder="How can we help?" />
									</div>
									<div className="space-y-2">
										<label className="text-sm font-medium">Message</label>
										<Textarea
											placeholder="Your message..."
											className="min-h-[150px]"
										/>
									</div>
									<Button className="w-full">Send Message</Button>
								</form>
							</div>

							{/* Contact Information */}
							<div className="space-y-8">
								<div className="bg-[#DEF4C6] p-8 rounded-lg">
									<h2 className="text-2xl font-bold text-primary mb-6">
										Contact Information
									</h2>
									<div className="space-y-6">
										{contactInfo.map((info, index) => (
											<div key={index} className="flex gap-4">
												<div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shrink-0">
													{info.icon}
												</div>
												<div>
													<h3 className="font-semibold text-lg text-primary">
														{info.title}
													</h3>
													<p className="text-gray-600 font-medium">
														{info.details}
													</p>
													<p className="text-sm text-gray-500">
														{info.description}
													</p>
												</div>
											</div>
										))}
									</div>
								</div>

								<div className="bg-[#DEF4C6] p-8 rounded-lg">
									<h2 className="text-2xl font-bold text-primary mb-4">FAQ</h2>
									<p className="text-gray-600 mb-4">
										Find quick answers to common questions in our FAQ section.
									</p>
									<Link href="/faq">
									<Button variant="outline" className="w-full">
										Visit FAQ Page
									</Button>
                           </Link>
								</div>
							</div>
						</div>
					</div>
				</div>
			</main>
			<Footer />
		</>
	);
}
