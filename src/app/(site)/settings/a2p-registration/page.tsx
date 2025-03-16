import { Metadata } from "next";
import A2PRegistrationForm from "./_components/a2p-registration-form";
import PageHeader from "@/components/pageheader";

export const metadata: Metadata = {
	title: "A2P 10DLC Registration",
	description: "Register your business for US A2P 10DLC messaging",
};

export default function A2PRegistrationPage() {
	return (
		<div className="space-y-6">
			<PageHeader
				title="A2P 10DLC Registration"
				description="Register your business for US A2P 10DLC messaging"
				backButton
			/>
			<A2PRegistrationForm />
		</div>
	);
}
