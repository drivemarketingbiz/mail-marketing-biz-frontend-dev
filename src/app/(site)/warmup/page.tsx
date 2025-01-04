import { Metadata } from "next";
import WarmupDashboard from "./_components/warmupDashboard";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `Email Warmup | ${siteConfig.name}`,
	description: "Warm up your email domains with automated campaigns",
};

export default function WarmupPage() {
	return <WarmupDashboard />;
}
