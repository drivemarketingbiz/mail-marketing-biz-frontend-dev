import { Metadata } from "next";
import WarmupDashboard from "./_components/warmupDashboard";

export const metadata: Metadata = {
	title: "Email Warmup | MooseMail",
	description: "Warm up your email domains with automated campaigns",
};

export default function WarmupPage() {
	return <WarmupDashboard />;
}
