import { Separator } from "@/components/ui/separator";
import SettingsForm from "./form";
import TwilioSettings from "./_components/twilioSettings";

export default async function Settings() {
	return (
		<div className="p-5 flex-grow h-full flex flex-col items-start gap-8 rounded-lg overflow-y-auto w-full max-w-4xl">
			<h1 className="text-3xl font-bold">Settings</h1>
			<Separator />
			<SettingsForm />
			<TwilioSettings />
		</div>
	);
}
