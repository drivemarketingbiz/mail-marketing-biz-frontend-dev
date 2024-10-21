import { Button } from "@/components/ui/button";
import { Tangerine } from "next/font/google";
import Link from "next/link";

const font = Tangerine({
	subsets: ["latin"],
	weight: ["400", "700"],
});

const Header = () => {
	return (
		<header className="w-full min-h-screen flex flex-col justify-between relative">
			<div className="flex-grow flex items-center justify-center relative z-50">
				<div className="flex items-center justify-center text-center flex-col gap-6 md:gap-8 max-w-4xl">
					<h1 className="lg:text-7xl md:text-6xl sm:text-5xl text-3xl font-semibold text-primary">
						Grow Your Business with Targeted{" "}
						<span className={`${font.className} text-[90px]`}>
							Lead Generation
						</span>
					</h1>
					<p className="md:text-2xl sm:text-lg font-medium max-w-lg">
						Find verified leads, send targeted emails, and track your results -
						all in one place.
					</p>

					<div className="flex items-center justify-center gap-4 flex-col">
						<Link href="/dashboard">
							<Button>Try MooseMail</Button>
						</Link>
						<p className="text-sm text-muted-foreground">
							No credit card required
						</p>
					</div>
				</div>
			</div>
		</header>
	);
};

export default Header;
