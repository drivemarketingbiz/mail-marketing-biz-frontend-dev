import { Metadata } from "next";
import Footer from "../../_sections/footer";
import Navbar from "../../_sections/navbar";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { MdMarkEmailRead, MdEmail, MdOutlineVerifiedUser } from "react-icons/md";
import { TbMailCheck, TbMailExclamation, TbMailUp } from "react-icons/tb";

export const metadata: Metadata = {
  title: "Email Verification Solutions | MooseMail",
  description: "Verify email addresses in bulk with MooseMail's powerful verification system. Improve deliverability and maintain a clean email list.",
  openGraph: {
    title: "Email Verification Solutions | MooseMail",
    description: "Verify email addresses in bulk with MooseMail's powerful verification system. Improve deliverability and maintain a clean email list.",
    images: ["/images/features/emailVerification.png"],
  },
};

export default function EmailVerification() {
  return (
    <>
      <main className="relative max-w-[1440px] mx-auto">
        <div className="w-full flex flex-col justify-between relative py-6">
          <Navbar />

          <div className="flex flex-col md:flex-row items-center justify-between gap-10 py-10 md:py-20 px-6">
            <div className="flex-1 space-y-6">
              <h1 className="text-4xl md:text-6xl font-bold text-primary">
                Verify Emails with Precision
              </h1>
              <p className="text-lg md:text-xl text-gray-600 max-w-xl">
                Ensure your email campaigns reach real inboxes. Our advanced verification system helps you maintain a clean email list and improve deliverability.
              </p>
              <div className="flex items-center gap-4">
                <Link href="/sign-up">
                  <Button className="flex items-center gap-2">
                    Start Verifying Emails <ArrowRightIcon className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/sign-up">
                  <Button variant="outline">View Demo</Button>
                </Link>
              </div>
            </div>
            <div className="flex-1">
              <Image
                src="/images/features/emailVerification.png"
                width={600}
                height={400}
                alt="Email Verification"
                className="rounded-lg"
              />
            </div>
          </div>

          <div className="py-20 px-6 bg-[#EFFDE0]">
            <h2 className="text-3xl md:text-4xl font-bold text-center text-primary mb-16">
              Why Choose MooseMail for Email Verification?
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {features.map((feature, index) => (
                <div key={index} className="bg-white p-6 rounded-lg space-y-4">
                  <div className="w-12 h-12 bg-[#DEF4C6] rounded-lg flex items-center justify-center">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-primary">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Verification Process Section */}
          <div className="py-20 px-6">
            <h2 className="text-3xl md:text-4xl font-bold text-center text-primary mb-16">
              Our Verification Process
            </h2>
            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {process.map((step, index) => (
                <div key={index} className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-[#DEF4C6] rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">{index + 1}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-primary">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="py-20 px-6 text-center">
            <div className="max-w-3xl mx-auto space-y-6 flex items-center flex-col justify-center">
              <h2 className="text-3xl md:text-4xl font-bold text-primary">
                Ready to Clean Your Email List?
              </h2>
              <p className="text-lg text-gray-600 max-w-xl">
                Start verifying your email lists today and improve your email campaign performance.
              </p>
              <Link href="/sign-up">
                <Button size="lg">Get Started Now</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

const features = [
  {
    title: "Bulk Verification",
    description: "Verify thousands of emails simultaneously with our powerful bulk verification system.",
    icon: <MdMarkEmailRead className="w-6 h-6 text-primary" />,
  },
  {
    title: "Real-time Verification",
    description: "Get instant verification results as you add new emails to your list.",
    icon: <TbMailCheck className="w-6 h-6 text-primary" />,
  },
  {
    title: "Syntax Validation",
    description: "Automatically detect and remove incorrectly formatted email addresses.",
    icon: <TbMailExclamation className="w-6 h-6 text-primary" />,
  },
  {
    title: "Domain Validation",
    description: "Verify if the email domain exists and can receive emails.",
    icon: <TbMailUp className="w-6 h-6 text-primary" />,
  },
  {
    title: "Catch-all Detection",
    description: "Identify catch-all email servers to improve accuracy.",
    icon: <MdEmail className="w-6 h-6 text-primary" />,
  },
  {
    title: "Detailed Reports",
    description: "Get comprehensive reports on your email verification results.",
    icon: <MdOutlineVerifiedUser className="w-6 h-6 text-primary" />,
  },
];

const process = [
  {
    title: "Upload Your List",
    description: "Upload your email list in CSV format or connect your data source directly.",
  },
  {
    title: "Verification Process",
    description: "Our system performs multiple checks to verify each email address.",
  },
  {
    title: "Get Results",
    description: "Download detailed verification results and clean email lists.",
  },
]; 