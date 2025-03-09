"use client";

import { useState } from "react";
import { A2PRegistration } from "@/interfaces/twilio";
import RegistrationStatus from "./registrationStatus";
import RegistrationForm from "./registrationForm";

interface A2PRegistrationFormProps {
	phoneNumber: string;
	a2pRegistration?: A2PRegistration;
	onRegistrationComplete: () => void;
}

export default function A2PRegistrationForm({
	phoneNumber,
	a2pRegistration,
	onRegistrationComplete,
}: A2PRegistrationFormProps) {
	const [statusDetails, setStatusDetails] = useState<any>(null);

	// If already registered, show status
	if (a2pRegistration?.isRegistered) {
		return (
			<RegistrationStatus
				a2pRegistration={a2pRegistration}
				statusDetails={statusDetails}
				setStatusDetails={setStatusDetails}
				onRegistrationComplete={onRegistrationComplete}
			/>
		);
	}

	// Otherwise, show the registration form
	return (
		<RegistrationForm
			phoneNumber={phoneNumber}
			a2pRegistration={a2pRegistration}
			onRegistrationComplete={onRegistrationComplete}
		/>
	);
}
