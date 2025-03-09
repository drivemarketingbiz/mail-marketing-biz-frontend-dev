import { Separator } from "@/components/ui/separator";
import PageHeader from "@/components/pageheader";
import SettingsTabs from "./_components/settingsTabs";

export default async function Settings() {
	return (
		<div className="flex-grow h-full overflow-y-auto w-full">
			<div className="w-full max-w-5xl flex flex-col gap-6">
				<PageHeader
					title="Settings"
					description="Manage your account preferences and integrations"
				/>
				<Separator />
				<SettingsTabs />
			</div>
		</div>
	);
}
