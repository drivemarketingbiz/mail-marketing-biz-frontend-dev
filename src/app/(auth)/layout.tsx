import { Suspense } from "react";

export default function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="relative">
			{/* Background pattern */}
			<div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
				<div className="absolute top-0 left-0 w-full h-full bg-grid-pattern" />
			</div>

			{/* Content */}
			<Suspense>{children}</Suspense>
		</div>
	);
}

// Add this to your globals.css file if not already present:
// .bg-grid-pattern {
//   background-size: 40px 40px;
//   background-image:
//     linear-gradient(to right, rgba(0, 0, 0, 0.05) 1px, transparent 1px),
//     linear-gradient(to bottom, rgba(0, 0, 0, 0.05) 1px, transparent 1px);
// }
