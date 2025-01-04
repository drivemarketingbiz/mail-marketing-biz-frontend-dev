import { Metadata } from "next";
import WarmupDetails from "../_components/warmupDetails";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: `Warmup Details | ${siteConfig.name}`,
	description: "View email warmup details and analytics",
};

export default function WarmupDetailsPage({
	params,
}: {
	params: { id: string };
}) {
	return <WarmupDetails id={params.id} />;
}
