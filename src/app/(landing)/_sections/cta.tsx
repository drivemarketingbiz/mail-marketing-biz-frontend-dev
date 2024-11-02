import { Button } from "@/components/ui/button";
import { Tangerine } from "next/font/google";

const font = Tangerine({
	subsets: ["latin"],
	weight: ["400", "700"],
});

const CTA = () => {
	return (
		<div className="w-full flex flex-col items-center justify-center gap-5 pb-20 md:pb-40">
			<h1 className="text-2xl md:text-5xl font-semibold text-primary text-center">
				Supercharge Your{" "}
				<span
					className={`${font.className} text-[40px] md:text-[80px] text-primary`}
				>
					Lead Generation
				</span>
			</h1>
			<p className="md:text-xl text-base max-w-md text-center">
				Sign up today and see how Moosemail can help you grow your business!
			</p>
			<Button>Sign Up Now</Button>
		</div>
	);
};

export default CTA;
