"use client";

import A2PRegistrationForm from "./_components/a2pRegistrationForm";
import PageHeader from "@/components/pageheader";
import { SettingsActionGuard } from "@/components/settingsActionGuard";
import { useSettingsPermission } from "@/hooks/useSettingsPermission";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default function A2PRegistrationPage() {
	const { canEdit } = useSettingsPermission();

	return (
		<div className="space-y-6">
			<PageHeader
				title="A2P 10DLC Registration"
				description="Register your business for US A2P 10DLC messaging"
				backButton
			/>

			{!canEdit && (
				<Alert>
					<AlertCircle className="h-4 w-4" />
					<AlertDescription>
						You're viewing this page in read-only mode. Contact your team
						administrator to request edit permissions.
					</AlertDescription>
				</Alert>
			)}

			<SettingsActionGuard showAlertMessage={false}>
				<A2PRegistrationForm />
			</SettingsActionGuard>
		</div>
	);
}
