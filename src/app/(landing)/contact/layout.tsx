import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contact Us | MooseMail",
  description:
    "Get in touch with MooseMail's support team. We're here to help you with any questions about our lead generation and email marketing solutions.",
  openGraph: {
    title: "Contact Us | MooseMail",
    description:
      "Get in touch with MooseMail's support team. We're here to help you with any questions about our lead generation and email marketing solutions.",
  },
}

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
} 