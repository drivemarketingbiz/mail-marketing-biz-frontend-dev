import { Metadata } from "next";
import WarmupDetails from "../_components/warmupDetails";

export const metadata: Metadata = {
	title: "Warmup Details | MooseMail",
	description: "View email warmup details and analytics",
};

export default function WarmupDetailsPage({
	params,
}: {
	params: { id: string };
}) {
	return <WarmupDetails id={params.id} />;
}
