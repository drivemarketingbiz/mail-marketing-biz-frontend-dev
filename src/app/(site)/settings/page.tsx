import { Separator } from "@/components/ui/separator";
import SettingsForm from "./form";
import TwilioSettings from "./_components/twilioSettings";
import GoogleCalendarSettings from "./_components/googleCalendarSettings";
import SignInLinkSettings from "./_components/signInLinkSettings";
import PageHeader from "@/components/pageheader";

export default async function Settings() {
	return (
		<div className="flex-grow h-full overflow-y-auto w-full">
			<div className="w-full max-w-4xl flex flex-col gap-8">
				<PageHeader title="Settings" />
				<Separator />
				<SettingsForm />
				<SignInLinkSettings />
				<TwilioSettings />
				<GoogleCalendarSettings />
			</div>
		</div>
	);
}
