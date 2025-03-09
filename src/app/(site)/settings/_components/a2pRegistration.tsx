"use client";

import type { A2PRegistration } from "@/interfaces/twilio";
import A2PRegistrationForm from "./a2pRegistrationForm";

interface A2PRegistrationProps {
	phoneNumber: string;
	a2pRegistration?: A2PRegistration;
	onRegistrationComplete: () => void;
}

export default function A2PRegistration({
	phoneNumber,
	a2pRegistration,
	onRegistrationComplete,
}: A2PRegistrationProps) {
	return (
		<A2PRegistrationForm
			phoneNumber={phoneNumber}
			a2pRegistration={a2pRegistration}
			onRegistrationComplete={onRegistrationComplete}
		/>
	);
}
