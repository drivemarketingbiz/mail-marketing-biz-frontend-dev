import { Metadata } from "next";
import Footer from "../../_sections/footer";
import Navbar from "../../_sections/navbar";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Data Collection | MooseMail",
  description: "Learn about how MooseMail obtains and handles data in compliance with all relevant laws and regulations.",
  openGraph: {
    title: "Data Collection | MooseMail",
    description: "Learn about how MooseMail obtains and handles data in compliance with all relevant laws and regulations.",
  },
};

const sections = [
  {
    title: "Our Data Collection Method",
    content: [
      "MooseMail obtains data via Google search engine results pages (SERPs). We do not access data by logging into any social media platform. All data obtained by MooseMail is publicly available to anyone who uses Google search.",
      "We are committed to compliance with all relevant laws and regulations in the industry, and we adhere strictly to the terms and conditions of all social media platforms.",
    ],
  },
  {
    title: "Key Points About Our Data Collection",
    content: [
      "• We don't use automated bots",
      "• We don't login to ANY social media platforms",
      "• All data is publicly available through Google",
      "• We never ask for anyone's social media login information",
    ],
  },
  {
    title: "Compliance and Security",
    content: [
      "Our commitment to legal compliance and data security is unwavering. We ensure that all our data collection methods are:",
      "• Fully compliant with applicable laws and regulations",
      "• Transparent and ethical",
      "• Respectful of user privacy",
      "• Limited to publicly available information",
    ],
  },
  {
    title: "Data Usage",
    content: [
      "The data we collect is used solely for the purpose of providing our services to our clients. We maintain strict data handling protocols to ensure:",
      "• Secure storage of all collected data",
      "• Proper data management practices",
      "• Compliance with data protection regulations",
      "• Respect for user privacy rights",
    ],
  },
];

export default function DataCollection() {
  return (
    <>
      <main className="relative max-w-[1440px] mx-auto">
        <div className="w-full flex flex-col justify-between relative py-6">
          <Navbar />

          <div className="flex flex-col items-center justify-between gap-10 py-10 md:py-20 px-6">
            <div className="flex flex-col items-center text-center space-y-6 max-w-4xl">
              <h1 className="text-4xl md:text-6xl font-bold text-primary">
                How We Obtain Data
              </h1>
              <p className="text-lg md:text-xl text-gray-600">
                Transparent, Compliant, and Ethical Data Collection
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