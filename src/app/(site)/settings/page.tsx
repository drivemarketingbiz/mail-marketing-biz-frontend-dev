import { Separator } from "@/components/ui/separator";
import SettingsForm from "./form";
import { getCurrentUser } from "@/lib/getCurrentUser";

export default async function Settings() {
	const user = await getCurrentUser()!;

	if (!user) {
		return <div>Getting user...</div>;
	}

	return (
		<div className="p-5 flex-grow h-full flex flex-col items-start gap-4 rounded-lg overflow-y-auto">
			<h1 className="text-3xl font-bold">Settings</h1>

			<Separator />

			<SettingsForm user={user} />
		</div>
	);
}
