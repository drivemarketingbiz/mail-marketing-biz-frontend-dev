import { Input } from "@/components/ui/input";

export default async function Dashboard() {
	return (
		<div className="px-4 flex-grow h-full flex flex-col items-start gap-10 rounded-lg overflow-y-auto p-4">
			<div className="flex items-center justify-center w-full">
				<Input placeholder="Search..." className="max-w-2xl" />
			</div>
		</div>
	);
}
