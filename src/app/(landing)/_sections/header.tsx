import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";
import Link from "next/link";

const Header = () => {
	return (
		<header className="w-full min-h-screen flex flex-col justify-between relative">
			<div className="flex-grow flex items-center justify-center relative z-50">
				<div className="flex items-center justify-center text-center flex-col gap-6 md:gap-8 max-w-4xl">
					<div className="border-white border rounded-full px-2 py-1 flex items-center justify-center gap-2">
						<Zap className="w-4 h-4" />
						<p className="font-semibold uppercase text-[10px] md:text-[12px]">
							Delivering Excellence
						</p>
					</div>
					<h1 className="lg:text-7xl md:text-6xl sm:text-5xl text-3xl font-semibold leading-none">
						All-in-One Software for Project Management
					</h1>
					<p className="md:text-2xl sm:text-lg font-normal px-1">
						Drive project success and team efficiency with our all-encompassing
						project management software. Get started today!
					</p>

					<div className="flex items-center justify-center gap-4">
						<Link href="/dashboard">
							<Button>Go to dashboard</Button>
						</Link>
						<Button variant="outline">Learn more</Button>
					</div>
				</div>
			</div>
		</header>
	);
};

export default Header;
